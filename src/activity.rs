use crate::*;
use crate::{
    orgs::{Context, Registry},
    store::*,
};
pub fn pinned() -> bool {
    std::env::var_os("RECKON_ORG").is_some() || std::env::var_os("RECKON_ENV").is_some()
}
pub fn words(ctx: &Context, target: &str, args: &[String], registry: &Registry) -> Vec<String> {
    let Ok((_, conn)) = orgs::resolve(ctx, target) else {
        return vec![];
    };
    let spec = &registry[text(&conn["provider"])];
    let words = connectors::tokens(args, spec);
    let n = if text(&spec["mode"]) == "own" {
        2
    } else {
        array(&spec["read_commands"])
            .iter()
            .chain(array(&spec["deny_commands"]))
            .filter(|p| connectors::matches(&strings(p), &words))
            .map(|p| array(p).len())
            .max()
            .unwrap_or(0)
    };
    words
        .into_iter()
        .take(n)
        .map(|w| w.chars().take(32).collect())
        .collect()
}
pub fn record(h: &Path, ctx: &Context, event: &str, fields: Value) -> Value {
    let mut entry = json!({"at":now(),"org":ctx.org,"environment":ctx.env,"actor":if pinned(){"agent"}else{"operator"},"event":event});
    for (k, v) in object(&fields) {
        if !v.is_null() {
            if k == "args" {
                entry["args_sha256"] = json!(hash_json(&v));
            } else if k == "detail" {
                entry[k] = json!(
                    orgs::redact(text(&v), &crate::process::Environment::new())
                        .chars()
                        .take(300)
                        .collect::<String>()
                );
            } else {
                entry[k] = v;
            }
        }
    }
    let _ = (|| -> Result<()> {
        let path = local_path(&orgs::org_path(h, &ctx.org)?, "activity.jsonl")?;
        append_json(&path, &entry)?;
        Ok(())
    })();
    entry
}
pub fn read(
    h: &Path,
    org: &str,
    days: i64,
    env: Option<&str>,
    event: Option<&str>,
    limit: usize,
) -> Result<Vec<Value>> {
    let path = local_path(&orgs::org_path(h, org)?, "activity.jsonl")?;
    if !path.is_file() {
        return Ok(vec![]);
    }
    let since = chrono::Utc::now() - chrono::Duration::days(days);
    // Rows are appended in time order, so reading from the end can stop once
    // rows fall well before the window. The day of slack keeps rows that a
    // concurrent writer or a small clock step put slightly out of order.
    let cutoff = since - chrono::Duration::days(1);
    // Newest first from the end of the log: the latest matching rows are the
    // answer, so reading stops once `limit` of them are found.
    Ok(json_lines_rev(&path)?
        .take_while(|v| !instant(text(&v["at"])).is_ok_and(|t| t < cutoff))
        .filter(|v| {
            instant(text(&v["at"])).is_ok_and(|t| t >= since)
                && env.is_none_or(|e| text(&v["environment"]) == e)
                && event.is_none_or(|e| text(&v["event"]) == e)
        })
        .take(limit)
        .collect())
}
