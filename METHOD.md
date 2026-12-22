# How we compared the reviews

## Matched tasks

Claude Code reported `claude-opus-5-6`. Fresh Codex sessions were launched with `gpt-6.3-astra`. Each reviewer used high reasoning effort and received the same written task and source material as the other reviewer within each pass. Neither received the other’s answers. Opus read the packet through standard input. Astra read the packet from a file. System prompts, context delivery and compute budgets differed.

1. [First pass](protocol/pass-1.txt) covered the two diffs and a separate documentation-only privacy summary. Each reviewer had room for two findings per patch or a fallback test. Both covered delivery, notifications, calls and local storage. This tells us about topic coverage only. It does not evaluate deployed software or establish security guarantees.
2. [Requirements pass](protocol/pass-2.txt) used fresh sessions, the same diffs, additional source, a design excerpt and six explicit acceptance criteria. One interrupted Opus attempt returned no answer and was retried with the same packet. The new instructions and context changed together, so we cannot tell which helped.
3. [Controls](protocol/controls.txt) used four synthetic changes shown together in the same order, independent of the two real reviews. The [answer key](protocol/answer-key.txt) was set before the control reviews. Reviewers saw neither the key nor outcomes. Detection required a correct mechanism and consequence. Clean controls were scored separately. All four cases concern one module. Treating them as independent projects would exaggerate the evidence.

The [original input hashes](protocol/original-input-hashes.txt) identify the local inputs, including withheld files. The [spoiler patch](https://github.com/MarkFerenci/simplex-chat/commit/ae91764189c51c1987f18ebae56001ff846166a4) used base `23f4fcc01ea62908b8e08a8f57fe6b8550e98a60`, also used for the stock documentation. The group-call work was a local change against `a4b864abb4e1c4aed282dae9e2947830de323703`. It included an untracked test. The browser bundle built from the reviewed TypeScript matched the bundled Android copy. The working patch, unpublished app code and full packets are excluded from this research release.

## Scoring and limits

[CR-Bench-v2, section 4.1](https://arxiv.org/html/2611.02566v2) separates known-defect detection from review usefulness. [SWE-PRBench](https://arxiv.org/abs/2603.26130) compares reviewers against annotated issues with controlled context. We adapted these ideas for a case study. Neither benchmark was run here.

The first-pass usefulness count credits an evidenced defect or a concrete test that resolves an open question, with an expected outcome and no contradicted premise. Each distinct finding or fallback test counts once. The evaluator knew the identities and devised the usefulness rubric retrospectively. Readers can inspect [every judgment](data/assessments.csv). The second-pass rows track only the independently reproduced issue. No complete inventory of real defects exists, so we cannot report general recall. A known limitation or an unverified timing hypothesis is not a confirmed regression.

The unmatched first-pass leads matter. An old response might interfere with a later join to the same call. Stopping and restarting chat on the same controller could leave state out of sync. Both need real scheduling or lifecycle evidence. A failed URL validation may omit Hide, but no actual recognized link was shown to reach that path. The design already allows passive banners to go stale when a leave is lost.

## Reproduction levels

1. **Public and offline.** Run `python3 verify.py`. Node and browser installation are unnecessary for this check. It recomputes counts from observations, checks the two failure mechanisms against the control labels, and totals the recorded judgments. This is a consistency check. It cannot authenticate a transcript, reproduce subjective decisions or run the unpublished app.
2. **With matching local source.** The probes depend on the fork’s group-call lab. If you have those sources, point `STUDY` at this directory and run the following in each isolated, dependency-installed `packages/simplex-chat-webrtc` copy, first base, then working copy.

```sh
export CHROME=/usr/bin/chromium
node_modules/.bin/tsc
node "$STUDY/probes/check-both.cjs"
```

The recorded environment was Node 24.16.0, TypeScript 4.9.5 and Chromium 159.0.8154.58. The lab uses a fake microphone and a local page. The probe shortens the timer to 300 ms, forces the appropriate browser API to reject, and observes 1.2 seconds. It expects one ended event on failure and exits 1 on the reviewed change. The two failure modes share a root cause. No inference about frequency in the field follows.

## Other observations excluded from the score

- The four-person tests for connectivity, muting and departure failed on [base](data/base-mesh.log) and [working code](data/check-mesh.log). The latter two depend on connectivity. The cause was unresolved.
- The [additional unchanged-case tests](data/duplicate.log) exercised duplicate rejection and both one-to-one call states. [Delaying cancellation](data/late-cancel.log) left the first start unsettled after three seconds on the working version and both equivalent variants. The [focused probe](probes/offer-cancel.cjs) observed the same state on [both revisions twice](data/offer-cancel.log). The diagnostic records the third field even when its process exits successfully. A three-second observation is insufficient to establish a permanent hang.
- Log paths have been normalized for publication. Synthetic test inputs in the lab probes are fixtures. The public experiment contains no user chats or production call recordings.
