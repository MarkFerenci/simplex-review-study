# Did the call end? Claude Opus 5.6 vs GPT Astra

A small paired code review of two changes to a SimpleX Chat fork, recorded on 22 December 2026. **Opus found the missing event on its first pass. Both reviewers found it in the requirements pass.** The most interesting result is what happened when we actually made a connection fail.

## Listen for the second signal

Imagine a telephone with an alarm clock wired to its bell. The call setup code starts a timer. If setup fails, it reports an error. The old timer could still ring later to tell the app that this particular connection ended. The working change cleaned up immediately and stopped the timer. It never rang that bell.

In the experiment, the bell represents the **groupPeerEnded** event. It is an illustration, not an actual sound from SimpleX. The browser returned an error in both versions.

| Local Chromium experiment | Base events | Working change events |
|---|---:|---:|
| Force local offer creation to fail | 2/2 | 0/2 |
| Force applying an incoming offer to fail | 2/2 | 0/2 |
| Explicitly end immediately after the failed start | 0/2 | 0/2 |

[Read both runs](data/both.log) · [Inspect the browser probe](probes/check-both.cjs)

The last row is a timing comparison excluded from the four failure trials. A failure could be reported before a later cancel. The probe describes these builds and should be adapted to test a fix. We confirmed the lost event in Chromium. A phone displaying “Connecting” indefinitely remains an unverified possibility. This is development code in a fork.

## What the models found

| Task | Claude Opus 5.6 | GPT-6.3 Astra |
|---|---:|---:|
| Identified the subsequently reproduced defect in pass one | Yes | No |
| Identified it in the separate requirements pass | Yes | Yes |
| Useful first-pass proposals, local assessment | 2 of 4 | 2 of 3 |
| Deliberate regressions detected | 2 of 2 | 2 of 2 |
| False alarms on equivalent edits | 0 of 2 | 0 of 2 |

**Counterexample.** Opus warned that an email link within a spoiler might become a web URL if it reached the new handler. Astra asked for the actual parser and accessor behavior. The [Swift accessor](https://github.com/MarkFerenci/simplex-chat/blob/ae91764189c51c1987f18ebae56001ff846166a4/apps/ios/SimpleXChat/ChatTypes.swift#L5967-L5977) and [Kotlin accessor](https://github.com/MarkFerenci/simplex-chat/blob/ae91764189c51c1987f18ebae56001ff846166a4/apps/multiplatform/common/src/commonMain/kotlin/chat/simplex/common/model/ChatModel.kt#L5504-L5509) both exclude these email hyperlinks. Neither reviewer had those definitions in pass one. Real mobile taps remain a useful test.

**The controls.** Four independent edits shared one original. J swapped the order of plain flag checks. Q let an unfinished connection survive cancellation. R let a stale hangup cancel a newer call while microphone access was pending. W replaced a map membership check with a defined-value check for object-only values. Both models gave the correct causal explanations and proposed relevant tests. See [J](data/J.log), [Q](data/Q.log), [R](data/R.log), [W](data/W.log) and [the unchanged version](data/original.log).

## Check the results

Run `python3 verify.py` from this directory. The script uses the standard library to recount the saved test outcomes and [review annotations](data/assessments.csv). The annotations are summaries, not raw model transcripts. The script cannot independently validate subjective grading. [Method, prompts, limitations and reproduction scope](METHOD.md).

**Conclusion.** One independently tested regression and four related controls cannot rank these models in general. Ask the reviewer for a test, run it against both versions and check whether the alleged failure is new.
