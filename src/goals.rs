use crate::store::*;
use crate::*;
pub fn valid_path(path: &str) -> bool {
    regex::Regex::new(r"^[A-Za-z0-9_-]+(\.[A-Za-z0-9_-]+)*$").is_ok_and(|r| r.is_match(path))
}
pub fn load(root: &Path, env: &str) -> Result<Vec<Value>> {
    let mut goals = serde_json::Map::new();
    for layer in ["_shared", env] {
        let path = local_path(root, format!("knowledge/{layer}/goals.json"))?;
        if !path.is_file() {
            continue;
        }
        let data = read_json(&path)?;
        ensure!(
            data.is_object() && data["goals"].is_array(),
            "{layer}/goals.json must contain a goals array"
        );
        for goal in array(&data["goals"]) {
            let words = &goal["command"];
            let matched = goal.get("match").cloned().unwrap_or(json!([]));
            ensure!(
                goal.is_object()
                    && orgs::valid_name(text(&goal["id"]))
                    && goal["title"].is_string()
                    && goal["provider"].is_string()
                    && words.is_array()
                    && matched.is_array()
                    && (!array(words).is_empty() || !array(&matched).is_empty())
                    && array(words)
                        .iter()
                        .chain(array(&matched))
                        .all(|w| w.is_string() && !text(w).is_empty())
                    && valid_path(text(&goal["path"]))
                    && goal["target"].is_number()
                    && goal
                        .get("direction")
                        .is_none_or(|value| ["up", "down"].contains(&text(value))),
                "{layer}/goals.json: each goal needs id, title, provider, command (words), path (a.b.0), a numeric target and direction up or down: {goal}"
            );
            goals.insert(text(&goal["id"]).into(), goal.clone());
        }
    }
    Ok(goals.into_values().collect())
}
pub(crate) type CachedSession = (String, std::result::Result<(PathBuf, Value), String>);
#[derive(Default)]
pub(crate) struct SessionCache {
    pub(crate) sessions: Vec<CachedSession>,
    pub(crate) evidence: std::collections::HashMap<String, std::result::Result<Vec<Value>, String>>,
}
fn goal_reading(goal: &Value, record: &Value, dir: &Path) -> Result<Value> {
    let value = read_json(&local_path(dir, "stdout.txt")?)
        .ok()
        .map(|v| pick(&v, text(&goal["path"])).clone())
        .filter(Value::is_number)
        .unwrap_or(Value::Null);
    let mut warnings = strings(&record["data_quality"]["warnings"]);
    if ["partial", "limit_reached"].contains(&text(&record["completeness"])) {
        warnings.insert(
            0,
            format!("saved read is {}", text(&record["completeness"])),
        );
    }
    Ok(
        json!({"value":value,"observed_at":record["observed_at"],"evidence":record["id"],"session":record["session"],"completeness":record["completeness"],"data_quality":record["data_quality"],"warnings":warnings}),
    )
}
type BestReading = (
    chrono::DateTime<chrono::Utc>,
    std::time::SystemTime,
    Value,
    PathBuf,
);
struct GoalState {
    goal: Value,
    best: Option<BestReading>,
    error: Option<String>,
}
fn compare(value: &Value, target: &Value) -> Option<std::cmp::Ordering> {
    let integer = |number: &Value| {
        number
            .as_i64()
            .map(i128::from)
            .or_else(|| number.as_u64().map(i128::from))
    };
    // Compare whole parts as integers so counters above 2^53 keep their precision.
    let float_integer = |float: f64, integer: i128| {
        let whole = (float.trunc() as i128).cmp(&integer);
        if whole == std::cmp::Ordering::Equal {
            float.fract().partial_cmp(&0.0)
        } else {
            Some(whole)
        }
    };
    match (integer(value), integer(target)) {
        (Some(value), Some(target)) => Some(value.cmp(&target)),
        (None, Some(target)) => float_integer(value.as_f64()?, target),
        (Some(value), None) => {
            float_integer(target.as_f64()?, value).map(std::cmp::Ordering::reverse)
        }
        (None, None) => value.as_f64()?.partial_cmp(&target.as_f64()?),
    }
}
fn truncate_err(msg: impl ToString) -> String {
    msg.to_string().chars().take(300).collect()
}
pub(crate) fn report_envs(
    root: &Path,
    org: &str,
    envs: &[String],
    registry: &orgs::Registry,
    mut cache: Option<&mut SessionCache>,
) -> std::collections::BTreeMap<String, Vec<Value>> {
    let mut results = std::collections::BTreeMap::new();
    let mut active: Vec<(String, Vec<GoalState>)> = vec![];
    for env in envs {
        match load(root, env) {
            Ok(goals) => {
                if goals.is_empty() {
                    results.insert(env.clone(), vec![]);
                } else {
                    active.push((
                        env.clone(),
                        goals
                            .into_iter()
                            .map(|goal| GoalState {
                                goal,
                                best: None,
                                error: None,
                            })
                            .collect(),
                    ));
                }
            }
            Err(e) => {
                results.insert(
                    env.clone(),
                    vec![json!({"goal":"goals.json","title":"goals file","status":"invalid","next":truncate_err(e)})],
                );
            }
        }
    }
    if active.is_empty() {
        return results;
    }
    let session_list = if let Some(c) = cache.as_deref() {
        Ok(c.sessions.clone())
    } else {
        local_path(root, "sessions")
            .and_then(|dir| entries(&dir))
            .map(|folders| {
                folders
                    .into_iter()
                    .map(|folder| {
                        let id = folder
                            .file_name()
                            .unwrap_or_default()
                            .to_string_lossy()
                            .into_owned();
                        let loaded = session_path(root, &id).map_err(|e| e.to_string());
                        (id, loaded)
                    })
                    .collect::<Vec<_>>()
            })
    };
    let mut local_evidence =
        std::collections::HashMap::<String, std::result::Result<Vec<Value>, String>>::new();
    match session_list {
        Err(e) => {
            let msg = e.to_string();
            for (_, goals) in &mut active {
                for state in goals {
                    state.error.get_or_insert_with(|| msg.clone());
                }
            }
        }
        Ok(sessions) => {
            for (id, loaded) in sessions {
                if active
                    .iter()
                    .all(|(_, goals)| goals.iter().all(|state| state.error.is_some()))
                {
                    break;
                }
                let (session, metadata) = match loaded {
                    Ok(pair) => pair,
                    Err(msg) => {
                        for (_, goals) in &mut active {
                            for state in goals {
                                state.error.get_or_insert_with(|| msg.clone());
                            }
                        }
                        continue;
                    }
                };
                let session_env = text(&metadata["environment"]);
                let Some((_, goals)) = active.iter_mut().find(|(env, _)| env == session_env) else {
                    continue;
                };
                if goals.iter().all(|state| state.error.is_some()) {
                    continue;
                }
                if metadata["org"] != org {
                    let msg = "goal evidence belongs to another org".to_owned();
                    for state in goals {
                        state.error.get_or_insert_with(|| msg.clone());
                    }
                    continue;
                }
                // Briefings use the same integrity checks as citations and session reports.
                let records = if let Some(c) = cache.as_deref_mut() {
                    c.evidence
                        .entry(id)
                        .or_insert_with(|| evidence(&session).map_err(|e| e.to_string()))
                } else {
                    local_evidence
                        .entry(id)
                        .or_insert_with(|| evidence(&session).map_err(|e| e.to_string()))
                };
                let records = match records {
                    Ok(records) => records,
                    Err(msg) => {
                        for state in goals {
                            state.error.get_or_insert_with(|| msg.clone());
                        }
                        continue;
                    }
                };
                for record in records {
                    if text(&record["environment"]) != session_env
                        || text(&record["status"]) != "ok"
                    {
                        continue;
                    }
                    let args = strings(&record["command"]);
                    let args = args.get(1..).unwrap_or(&[]);
                    let provider = &record["provider"];
                    for state in goals.iter_mut() {
                        if state.error.is_some() || provider != &state.goal["provider"] {
                            continue;
                        }
                        let spec = registry
                            .get(text(&state.goal["provider"]))
                            .unwrap_or(&Value::Null);
                        if !connectors::matches(
                            &strings(&state.goal["command"]),
                            &connectors::tokens(args, spec),
                        ) || strings(&state.goal["match"]).iter().any(|m| {
                            !args.iter().any(|a| {
                                a == m
                                    || (m.starts_with('-') && a.starts_with(&format!("{m}=")))
                                    || (a.starts_with('-')
                                        && a.split_once('=').is_some_and(|(_, value)| value == m))
                            })
                        }) {
                            continue;
                        }
                        let candidate = (|| -> Result<BestReading> {
                            let dir =
                                local_path(&session, format!("evidence/{}", text(&record["id"])))?;
                            let path = local_path(&dir, "record.json")?;
                            let stamp = instant(text(&record["observed_at"])).map_err(|_| {
                                anyhow!(
                                    "invalid observation time in evidence {}",
                                    text(&record["id"])
                                )
                            })?;
                            let modified = path.metadata()?.modified()?;
                            Ok((stamp, modified, record.clone(), dir))
                        })();
                        match candidate {
                            Ok((stamp, modified, record, dir)) => {
                                if state
                                    .best
                                    .as_ref()
                                    .is_none_or(|(s, t, _, _)| (stamp, modified) > (*s, *t))
                                {
                                    state.best = Some((stamp, modified, record, dir));
                                }
                            }
                            Err(e) => {
                                state.error = Some(e.to_string());
                            }
                        }
                    }
                }
            }
        }
    }
    for (env, goals) in active {
        let rows = goals
            .into_iter()
            .map(|state| {
                let g = state.goal;
                let mut row = json!({"goal":g["id"],"title":g["title"],"target":g["target"],"direction":g["direction"].as_str().unwrap_or("up")});
                let outcome = match state.error {
                    Some(msg) => Err(anyhow!(msg)),
                    None => match state.best {
                        Some((_, _, record, dir)) => goal_reading(&g, &record, &dir).map(Some),
                        None => Ok(None),
                    },
                };
                match outcome {
                    Ok(Some(seen)) => {
                        for (k, v) in object(&seen) {
                            row[k] = v;
                        }
                        if let Some(order) = compare(&row["value"], &g["target"]) {
                            let hit = if text(&row["direction"]) == "up" { order.is_ge() } else { order.is_le() };
                            row["status"] = json!(if hit { "on track" } else { "behind" });
                        } else {
                            row["status"] = json!("unreadable");
                            row["next"] = json!(format!("no number at {} in evidence {}",text(&g["path"]),text(&row["evidence"])));
                        }
                    }
                    Ok(None) => {
                        row["status"] = json!("no reading");
                        row["next"] = json!(format!("reckon run {} --session <id> -- {} ... -o json",text(&g["provider"]),strings(&g["command"]).join(" ")));
                    }
                    Err(e) => {
                        row["status"] = json!("invalid");
                        row["next"] = json!(truncate_err(e));
                    }
                }
                row
            })
            .collect();
        results.insert(env, rows);
    }
    results
}
pub fn report(root: &Path, org: &str, env: &str, registry: &orgs::Registry) -> Vec<Value> {
    report_envs(root, org, &[env.to_owned()], registry, None)
        .remove(env)
        .unwrap_or_default()
}
#[cfg(test)]
mod tests {
    use super::*;
    use std::fs;
    #[test]
    fn report_envs_checks_tampered_multi_provider_evidence_and_isolates_envs() {
        let dir = tempfile::tempdir().expect("tempdir");
        let root = dir.path();
        let registry = orgs::providers().expect("registry");
        let goal_json = json!({
            "goals": [{
                "id": "clicks",
                "title": "Clicks",
                "provider": "gsc",
                "command": ["performance"],
                "path": "current.clicks",
                "target": 10,
                "direction": "down"
            }]
        });
        write_json(&root.join("knowledge/prod/goals.json"), &goal_json).expect("prod goals");
        write_json(&root.join("knowledge/staging/goals.json"), &goal_json).expect("staging goals");

        // Healthy prod session with a matching gsc reading.
        let (prod_session, _) =
            create(root, "acme", "prod", "check prod", "task", json!({})).expect("prod session");
        let ev_dir = prod_session.join("evidence/e1");
        fs::create_dir_all(&ev_dir).expect("ev dir");
        let stdout = br#"{"current":{"clicks":4,"start":"2026-10-01","end":"2026-10-07","complete":true,"data_state":"final","row_count":1}}"#;
        let stderr = b"";
        fs::write(ev_dir.join("stdout.txt"), stdout).expect("stdout");
        fs::write(ev_dir.join("stderr.txt"), stderr).expect("stderr");
        write_json(
            &ev_dir.join("record.json"),
            &json!({
                "schema_version": SCHEMA,
                "id": "e1",
                "session": prod_session.file_name().expect("name").to_string_lossy(),
                "org": "acme",
                "environment": "prod",
                "provider": "gsc",
                "operation": "run:gsc",
                "capability": "run",
                "connection": "gsc-prod",
                "command": ["gsc", "performance", "--site", "sc-domain:acme.com", "-o", "json"],
                "status": "ok",
                "observed_at": now(),
                "artifacts": {
                    "stdout": {"path": "evidence/e1/stdout.txt", "bytes": stdout.len(), "sha256": sha256(stdout)},
                    "stderr": {"path": "evidence/e1/stderr.txt", "bytes": stderr.len(), "sha256": sha256(stderr)}
                },
                "exit_code": 0,
                "completeness": "complete",
                "data_quality": {"warnings": []}
            }),
        )
        .expect("record");

        // Staging session holds unrelated-provider (jenkins) evidence that has been tampered with.
        let (staging_session, _) =
            create(root, "acme", "staging", "check stage", "task", json!({})).expect("stage");
        let bad_dir = staging_session.join("evidence/e2");
        fs::create_dir_all(&bad_dir).expect("bad dir");
        fs::write(bad_dir.join("stdout.txt"), b"tampered").expect("tampered stdout");
        fs::write(bad_dir.join("stderr.txt"), b"").expect("stderr");
        write_json(
            &bad_dir.join("record.json"),
            &json!({
                "schema_version": SCHEMA,
                "id": "e2",
                "session": staging_session.file_name().expect("name").to_string_lossy(),
                "org": "acme",
                "environment": "staging",
                "provider": "jenkins",
                "operation": "run:jenkins",
                "capability": "run",
                "connection": "jenkins-stage",
                "command": ["jenkins", "job", "list"],
                "status": "ok",
                "observed_at": now(),
                "artifacts": {
                    "stdout": {"path": "evidence/e2/stdout.txt", "bytes": 8, "sha256": sha256(b"original")},
                    "stderr": {"path": "evidence/e2/stderr.txt", "bytes": 0, "sha256": sha256(b"")}
                },
                "exit_code": 0,
                "completeness": "complete",
                "data_quality": {"warnings": []}
            }),
        )
        .expect("bad record");

        let rows = report_envs(
            root,
            "acme",
            &["prod".into(), "staging".into()],
            &registry,
            None,
        );
        assert_eq!(rows["prod"][0]["status"], "on track", "{:?}", rows["prod"]);
        assert_eq!(rows["prod"][0]["value"], 4);
        assert_eq!(rows["staging"][0]["status"], "invalid");
        assert!(
            text(&rows["staging"][0]["next"]).contains("evidence integrity check failed"),
            "{:?}",
            rows["staging"]
        );
    }
}
