"""Runs the Python parts of check-steps.mts: build and change programs in the lesson harness, and every "what will this print?" question."""
import json, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "public", "lessons"))
import builtins, io  # noqa: E402
import harness  # noqa: E402

data = json.load(open(sys.argv[1]))
problems = 0
for p in data["py"]:
    r = json.loads(harness.run_lesson(p["code"], json.dumps(p["check"])))
    if r["passed"] != p["pass"]:
        problems += 1
        print("✗", p["id"], "should pass" if p["pass"] else "should NOT pass", r.get("error"), r.get("missing"))


def printed(code, inputs):
    feed, out, old, old_in = list(inputs), io.StringIO(), sys.stdout, builtins.input
    sys.stdout, builtins.input = out, lambda *_: str(feed.pop(0))
    err = None
    try:
        exec(compile(code, "<q>", "exec"), {"__name__": "__main__"})
    except Exception as e:  # noqa: BLE001
        err = e
    finally:
        sys.stdout, builtins.input = old, old_in
    text = "\n".join(l.rstrip() for l in out.getvalue().strip().split("\n"))
    return text if err is None else (text + "\nthen an error" if text else "An error")


for q in data["ask"]:
    got = printed(q["code"], q["inputs"])
    if got != q["want"]:
        problems += 1
        print("✗", q["id"], "prints", repr(got), "not", repr(q["want"]))
    if got in q["others"]:
        problems += 1
        print("✗", q["id"], "has the right answer twice")
print("%d Python programs and %d questions run, %d problem(s)" % (len(data["py"]), len(data["ask"]), problems))
sys.exit(1 if problems else 0)
