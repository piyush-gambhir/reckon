use crate::*;
use crate::{
    orgs::{Context, Registry},
    store::*,
};
use std::collections::BTreeMap;
fn brief_with_spend(
    h: &Path,
    ctx: &Context,
    registry: &Registry,
    days: i64,
    envs: &[String],
    prices: Option<&Value>,
    precomputed_warning: Option<Option<String>>,
) -> Result<Value> {
    let envs = if envs.is_empty() {
        vec![ctx.env.clone()]
    } else {
        envs.to_vec()
    };
    let root = orgs::workspace(h, &ctx.org)?;
    let since = chrono::Utc::now() - chrono::Duration::days(days);
    let (mut sessions, mut findings, mut pending, mut unknown, mut attention, mut stale) =
        (vec![], vec![], vec![], vec![], vec![], vec![]);
    let mut series: BTreeMap<String, Value> = BTreeMap::new();
    let mut session_cache = goals::SessionCache::default();
    for folder in entries(&local_path(&root, "sessions")?)?.into_iter().rev() {
        let id = folder
            .file_name()
            .unwrap_or_default()
            .to_string_lossy()
            .into_owned();
        let path = local_path(&root, folder.strip_prefix(&root)?.join("session.json"))?;
        let read = if path.is_file() {
            read_json(&path)
        } else {
            Err(anyhow!("unknown session: {id}"))
        };
        let cached_session = identifier(&id)
            .and_then(|valid_id| {
                let data = match &read {
                    Ok(data) => data,
                    Err(e) => bail!("{e}"),
                };
                validate_session(data, valid_id)?;
                Ok((folder.clone(), data.clone()))
            })
            .map_err(|e| e.to_string());
        let session_valid = cached_session.is_ok();
        let session_err = cached_session.as_ref().err().cloned();
        session_cache.sessions.push((id.clone(), cached_session));
        let Ok(data) = read else {
            continue;
        };
        if !data.is_object()
            || !data["notes"].is_array()
            || data["org"] != ctx.org
            || text(&data["id"]) != id
            || !envs.contains(&text(&data["environment"]).to_owned())
        {
            continue;
        }
        let flow = &data["workflow"];
        if flow.is_object()
            && flow["id"].is_string()
            && flow["params"].is_object()
            && flow
                .get("series")
                .is_none_or(|v| v.is_array() && array(v).iter().all(Value::is_string))
        {
            let keys = strings(&flow["series"])
                .into_iter()
                .collect::<std::collections::BTreeSet<_>>();
            let identity = canonical(&json!([
                flow["id"],
                data["environment"],
                keys.iter()
                    .map(|k| json!([k, flow["params"][k]]))
                    .collect::<Vec<_>>()
            ]));
            let row=series.entry(identity).or_insert_with(||json!({"workflow":flow["id"],"environment":data["environment"],"series":keys.iter().map(|k|format!("{k}={}",text(&flow["params"][k]))).collect::<Vec<_>>().join(" "),"last_done":null,"session":null,"open":[]}));
            if text(&data["status"]) == "done" {
                if let Ok(done) = finished_at(&data)
                    && (row["last_done"].is_null()
                        || instant(text(&row["last_done"])).is_ok_and(|t| done > t))
                {
                    row["last_done"] =
                        json!(done.to_rfc3339_opts(chrono::SecondsFormat::AutoSi, true));
                    row["session"] = data["id"].clone();
                }
            } else if text(&data["status"]) == "open" {
                row["open"]
                    .as_array_mut()
                    .expect("array")
                    .push(data["id"].clone());
            }
        }
        if text(&data["status"]) == "open" {
            sessions.push(json!({"id":data["id"],"environment":data["environment"],"question":data["question"],"since":data["created_at"]}));
        }
        let recent = array(&data["notes"])
            .iter()
            .filter(|n| {
                text(&n["kind"]) == "finding"
                    && !truth(&n["withdrawn_at"])
                    && instant(text(&n["recorded_at"])).is_ok_and(|t| t >= since)
            })
            .collect::<Vec<_>>();
        if !recent.is_empty() {
            let records = if session_valid {
                let res = evidence(&folder).map_err(|e| e.to_string());
                session_cache.evidence.insert(id.clone(), res.clone());
                res
            } else {
                Err(session_err.unwrap_or_else(|| format!("unknown session: {id}")))
            };
            for note in recent {
                let citations = match &records {
                    Ok(records) => investigation::citations(note, records),
                    Err(error) => {
                        json!({"ok":false,"problems":[format!("evidence integrity: {error}")],"warnings":[]})
                    }
                };
                findings.push(json!({"session":data["id"],"environment":data["environment"],"text":note["text"],"at":note["recorded_at"],"citations":citations}));
            }
        }
    }
    session_cache.sessions.reverse();
    for folder in entries(&local_path(&root, "actions")?)?.into_iter().rev() {
        local_path(&root, folder.strip_prefix(&root)?.join("action.json"))?;
        let id = folder.file_name().unwrap_or_default().to_string_lossy();
        let Ok((_, action)) = actions::load(&root, &id) else {
            continue;
        };
        if action["org"] != ctx.org || !envs.contains(&text(&action["environment"]).to_owned()) {
            continue;
        }
        let row = json!({"id":action["id"],"operation":action["operation"],"connection":action["connection"],"environment":action["environment"],"target":actions::target_text(text(&action["operation"]),&action["params"])});
        if text(&action["status"]) == "prepared" {
            pending.push(row);
        } else if ["unknown", "running"].contains(&text(&action["status"])) {
            unknown.push(row);
        }
    }
    let connections = object(&ctx.data["connections"]);
    let mut which_cache = std::collections::HashMap::<String, bool>::new();
    let mut state_by_conn = BTreeMap::<String, String>::new();
    for (name, conn) in &connections {
        if !envs.iter().any(|env| orgs::applies(conn, env)) {
            continue;
        }
        let spec = &registry[text(&conn["provider"])];
        let state = match orgs::configured(h, &ctx.org, name, spec, None) {
            Ok(ready) => {
                let binary = text(&spec["binary"]);
                let installed = *which_cache
                    .entry(binary.to_owned())
                    .or_insert_with(|| which(binary).is_some());
                if !installed {
                    "no_cli"
                } else if ready {
                    "ready"
                } else {
                    "no_credentials"
                }
                .to_owned()
            }
            Err(e) => format!("invalid: {e}"),
        };
        state_by_conn.insert(name.clone(), state);
    }
    for env in &envs {
        let prefix = if envs.len() > 1 {
            format!("[{env}] ")
        } else {
            String::new()
        };
        for (name, conn) in &connections {
            if orgs::applies(conn, env)
                && let Some(state) = state_by_conn.get(name)
                && state != "ready"
            {
                let message = format!("{prefix}{name}: {state}");
                if !attention.contains(&message) {
                    attention.push(message);
                }
            }
        }
    }
    let events = activity::read(h, &ctx.org, days, None, None, 100000)?
        .into_iter()
        .filter(|e| envs.contains(&text(&e["environment"]).to_owned()))
        .collect::<Vec<_>>();
    let refused=events.iter().filter(|e|text(&e["event"])=="refused").take(20).map(|e|json!({"at":e["at"],"environment":e["environment"],"actor":e["actor"],"target":e["target"],"command":strings(&e["command"]).join(" "),"detail":e["detail"].as_str().unwrap_or("")})).collect::<Vec<_>>();
    let mut goal_rows =
        goals::report_envs(&root, &ctx.org, &envs, registry, Some(&mut session_cache));
    let mut targets = vec![];
    for env in &envs {
        for mut row in goal_rows.remove(env).unwrap_or_default() {
            row["environment"] = json!(env);
            targets.push(row);
        }
    }
    let mut new = watches::inbox(h, &ctx.org, days, None)?
        .into_iter()
        .filter(|r| envs.iter().any(|env| text(&r["environment"]) == env))
        .collect::<Vec<_>>();
    new.sort_by_key(|r| std::cmp::Reverse(text(&r["at"]).to_owned()));
    new.truncate(30);
    for layer in std::iter::once("_shared".to_owned()).chain(envs.clone()) {
        for path in entries(&local_path(&root, format!("knowledge/{layer}"))?)? {
            if path.extension().is_some_and(|e| e == "md")
                && let Ok(modified) = path.metadata().and_then(|m| m.modified())
            {
                let age = (chrono::Utc::now() - chrono::DateTime::<chrono::Utc>::from(modified))
                    .num_days();
                if age > 90 {
                    stale.push(format!(
                        "{layer}/{} ({age} days)",
                        path.file_name().unwrap_or_default().to_string_lossy()
                    ));
                }
            }
        }
    }
    let mut reviews = series.into_values().collect::<Vec<_>>();
    reviews.sort_by_key(|r| {
        (
            text(&r["last_done"]).to_owned(),
            text(&r["workflow"]).to_owned(),
        )
    });
    let warning = match precomputed_warning {
        Some(v) => v,
        None => match spend::over_from_data(h, &ctx.org, &ctx.data, prices) {
            Ok(v) => v,
            Err(e) => Some(format!("could not check the agent budget: {e}")),
        },
    };
    Ok(
        json!({"org":ctx.org,"environment":if envs.len()==1{ctx.env.as_str()}else{"all"},"days":days,"open_sessions":sessions,"recent_findings":findings.into_iter().take(20).collect::<Vec<_>>(),"writes_waiting_for_approval":pending,"writes_with_unknown_outcome":unknown,"connections_needing_attention":attention,"stale_knowledge":stale,"refused_runs":refused,"runs":events.iter().filter(|e|text(&e["event"])=="run").count(),"goals":targets,"inbox":new,"agent_budget":warning.into_iter().collect::<Vec<_>>(),"reviews":reviews}),
    )
}
pub fn brief(
    h: &Path,
    ctx: &Context,
    registry: &Registry,
    days: i64,
    envs: &[String],
) -> Result<Value> {
    brief_with_spend(h, ctx, registry, days, envs, None, None)
}
pub fn all_orgs(h: &Path, registry: &Registry, days: i64) -> Result<Value> {
    ensure!(
        !activity::pinned(),
        "a pinned agent sees only its own org; run reckon brief --all-orgs in your own terminal"
    );
    let mut results = vec![];
    let mut prices: Option<Value> = None;
    for org in orgs::orgs(h)? {
        let data = orgs::load(h, &org, registry)?;
        let envs = strings(&data["environments"]);
        let ctx = Context::from_data(data, &envs[0]);
        let table = match &prices {
            Some(table) => table,
            None => prices.insert(spend::load_prices(h)?),
        };
        let matching_report = match spend::budget_from_data(&ctx.data) {
            Ok(limit) if truth(&limit) && limit["days"].as_i64().unwrap_or(30) == days => {
                let report = spend::report_with(h, &org, days, Some(&ctx.data), Some(table))?;
                let warning = spend::budget_warning(&org, &limit, &report);
                Some((warning, report))
            }
            _ => None,
        };
        let (precomputed_warning, report) = match matching_report {
            Some((warning, report)) => (Some(warning), Some(report)),
            None => (None, None),
        };
        let mut r = brief_with_spend(
            h,
            &ctx,
            registry,
            days,
            &envs,
            Some(table),
            precomputed_warning,
        )?;
        let report = match report {
            Some(report) => report,
            None => spend::report_with(h, &org, days, Some(&ctx.data), Some(table))?,
        };
        r["agent_tokens"] = report["tokens"].clone();
        results.push(r);
    }
    Ok(json!({"days":days,"orgs":results}))
}
pub fn review_line(r: &Value) -> String {
    let mut line = format!(
        "[{}] {}{}: ",
        text(&r["environment"]),
        text(&r["workflow"]),
        if truth(&r["series"]) {
            format!(" {}", text(&r["series"]))
        } else {
            String::new()
        }
    );
    if truth(&r["last_done"]) {
        line.push_str(&format!(
            "last done {} ({} days ago, {})",
            text(&r["last_done"]).get(..10).unwrap_or(""),
            instant(text(&r["last_done"]))
                .map(|t| (chrono::Utc::now() - t).num_days())
                .unwrap_or(0),
            text(&r["session"])
        ));
    } else {
        line.push_str("never finished");
    }
    if truth(&r["open"]) {
        line.push_str(&format!("; open: {}", strings(&r["open"]).join(", ")));
    }
    line
}
fn goal_line(r: &Value) -> String {
    let where_ = format!("[{}] {}: ", text(&r["environment"]), text(&r["title"]));
    if ["no reading", "unreadable", "invalid"].contains(&text(&r["status"])) {
        return format!("{where_}{} ({})", text(&r["status"]), text(&r["next"]));
    }
    format!(
        "{where_}{} vs target {}, {} (observed {}, {}){}",
        number(&r["value"]),
        number(&r["target"]),
        text(&r["status"]),
        text(&r["observed_at"]).get(..10).unwrap_or(""),
        text(&r["evidence"]),
        investigation::citation_qualifier(r)
    )
}
pub fn render(result: &Value) -> String {
    let mut lines = vec![
        format!(
            "# Brief: {} / {} (last {} days)",
            text(&result["org"]),
            text(&result["environment"]),
            result["days"]
        ),
        String::new(),
    ];
    for (title, key) in [
        ("Agent budget", "agent_budget"),
        ("New from watches (reckon inbox)", "inbox"),
        ("Goals (from the newest saved read)", "goals"),
        (
            "Reviews (each series' last finished run; the next one follows it up)",
            "reviews",
        ),
        (
            "Writes with an unknown outcome (run reckon act reconcile)",
            "writes_with_unknown_outcome",
        ),
        (
            "Writes waiting for approval (reckon act apply)",
            "writes_waiting_for_approval",
        ),
        ("Open sessions", "open_sessions"),
        ("Recent findings", "recent_findings"),
        (
            "Refused runs (wrong context, denied commands, budgets)",
            "refused_runs",
        ),
        (
            "Connections needing attention",
            "connections_needing_attention",
        ),
        ("Knowledge not touched in 90 days", "stale_knowledge"),
    ] {
        lines.extend([format!("## {title}"), String::new()]);
        if array(&result[key]).is_empty() {
            lines.push("None.".into());
        }
        for r in array(&result[key]) {
            let line = match key {
                "agent_budget" | "connections_needing_attention" | "stale_knowledge" => {
                    text(r).into()
                }
                "inbox" => format!(
                    "[{}] {}: {}  ({})",
                    text(&r["environment"]),
                    text(&r["watch"]),
                    text(&r["title"]),
                    text(&r["at"]).get(..16).unwrap_or("")
                ),
                "goals" => goal_line(r),
                "reviews" => review_line(r),
                "writes_with_unknown_outcome" | "writes_waiting_for_approval" => format!(
                    "{}  {} {} via {}",
                    text(&r["id"]),
                    text(&r["operation"]),
                    text(&r["target"]),
                    text(&r["connection"])
                ),
                "open_sessions" => format!(
                    "{}  [{}] {}",
                    text(&r["id"]),
                    text(&r["environment"]),
                    text(&r["question"])
                ),
                "recent_findings" => format!(
                    "[{}] {}  ({}){}",
                    text(&r["environment"]),
                    text(&r["text"]),
                    text(&r["session"]),
                    investigation::citation_qualifier(&r["citations"])
                ),
                _ => format!(
                    "{}  [{}] {} {} {}: {}",
                    text(&r["at"]),
                    text(&r["environment"]),
                    text(&r["actor"]),
                    text(&r["target"]),
                    text(&r["command"]),
                    text(&r["detail"])
                ),
            };
            lines.push(format!("- {line}"));
        }
        lines.push(String::new());
    }
    lines.join("\n")
}
pub fn render_all(result: &Value) -> String {
    let mut lines=vec![format!("# Brief: all orgs (last {} days)",result["days"]),String::new(),"| Org | Unknown writes | Waiting writes | Open sessions | Findings | Refused | Runs | Attention | Agent tokens |".into(),"| --- | --- | --- | --- | --- | --- | --- | --- | --- |".into()];
    for r in array(&result["orgs"]) {
        lines.push(format!(
            "| {} | {} | {} | {} | {} | {} | {} | {} | {} |",
            text(&r["org"]),
            array(&r["writes_with_unknown_outcome"]).len(),
            array(&r["writes_waiting_for_approval"]).len(),
            array(&r["open_sessions"]).len(),
            array(&r["recent_findings"]).len(),
            array(&r["refused_runs"]).len(),
            r["runs"],
            array(&r["connections_needing_attention"]).len(),
            r["agent_tokens"]
        ));
    }
    if array(&result["orgs"]).is_empty() {
        lines.push("| no orgs yet | | | | | | | | |".into());
    }
    lines.push(String::new());
    for r in array(&result["orgs"]) {
        for line in render(r).lines() {
            lines.push(if let Some(rest) = line.strip_prefix("# Brief: ") {
                format!("## {rest}")
            } else if line.starts_with("## ") {
                format!("#{line}")
            } else {
                line.into()
            });
        }
        lines.push(String::new());
    }
    lines.join("\n")
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn all_orgs_matches_budget_and_report_windows() {
        let dir = tempfile::tempdir().expect("tempdir");
        let h = dir.path();
        let registry = orgs::providers().expect("registry");
        orgs::create(h, "alpha", None, vec!["staging".into()], None, &registry).expect("add alpha");
        orgs::create(h, "beta", None, vec!["staging".into()], None, &registry).expect("add beta");
        spend::set_budget(h, "alpha", 100, 7).expect("alpha budget");
        spend::set_budget(h, "beta", 100, 30).expect("beta budget");
        let out = all_orgs(h, &registry, 7).expect("all_orgs");
        assert_eq!(array(&out["orgs"]).len(), 2);
        assert_eq!(out["orgs"][0]["org"], "alpha");
        assert_eq!(out["orgs"][1]["org"], "beta");
    }
    #[test]
    fn hoisted_attention_matches_env_scope_and_order() {
        let dir = tempfile::tempdir().expect("tempdir");
        let h = dir.path();
        let registry = orgs::providers().expect("registry");
        orgs::create(
            h,
            "acme",
            None,
            vec!["staging".into(), "prod".into()],
            None,
            &registry,
        )
        .expect("add org");
        let mut data = orgs::load(h, "acme", &registry).expect("load");
        data["connections"]["graf-all"] = json!({"provider": "grafana"});
        data["connections"]["graf-prod"] = json!({"provider": "grafana", "env": "prod"});
        orgs::save(h, &data, &registry).expect("save");
        let ctx = Context::from_data(data, "staging");
        let envs = vec!["staging".into(), "prod".into()];
        let out = brief(h, &ctx, &registry, 7, &envs).expect("brief");
        let attention = strings(&out["connections_needing_attention"]);
        assert_eq!(attention.len(), 3);
        assert!(attention[0].starts_with("[staging] graf-all: "));
        assert!(attention[1].starts_with("[prod] graf-all: "));
        assert!(attention[2].starts_with("[prod] graf-prod: "));
        let single = brief(h, &ctx, &registry, 7, &["staging".into()]).expect("single");
        let single_att = strings(&single["connections_needing_attention"]);
        assert_eq!(single_att.len(), 1);
        assert!(single_att[0].starts_with("graf-all: "));
    }
    #[test]
    fn brief_filters_inbox_to_requested_envs_and_sorts_desc() {
        let dir = tempfile::tempdir().expect("tempdir");
        let h = dir.path();
        let registry = orgs::providers().expect("registry");
        orgs::create(
            h,
            "acme",
            None,
            vec!["staging".into(), "uat".into(), "prod".into()],
            None,
            &registry,
        )
        .expect("add org");
        let data = orgs::load(h, "acme", &registry).expect("load");
        let inbox_path = orgs::workspace(h, "acme").expect("ws").join("inbox.jsonl");
        let ts = now();
        append_json(
            &inbox_path,
            &json!({"at": ts, "watch": "w1", "environment": "staging", "title": "first"}),
        )
        .expect("append 1");
        append_json(
            &inbox_path,
            &json!({"at": ts, "watch": "w2", "environment": "prod", "title": "skip"}),
        )
        .expect("append 2");
        append_json(
            &inbox_path,
            &json!({"at": ts, "watch": "w3", "environment": "uat", "title": "second"}),
        )
        .expect("append 3");
        let ctx = Context::from_data(data, "staging");
        let out = brief(h, &ctx, &registry, 7, &["staging".into(), "uat".into()]).expect("brief");
        let titles = array(&out["inbox"])
            .iter()
            .map(|r| text(&r["title"]).to_owned())
            .collect::<Vec<_>>();
        assert_eq!(titles, vec!["second", "first"]);
    }
}
