import { Effect, Layer, Stream } from "effect"
import { makeLocationNode } from "@opencode/util/effect/app-node"
import { Bus } from "@opencode/core/bus"
import { Form } from "@opencode/core/form"

let decision: "compact" | "stop" = "compact"

/** What the test answers when compaction asks before compacting. */
export const setCompactionDecision = (next: "compact" | "stop") => {
  decision = next
}

/** Answers the compaction warning the way a user would, so a test does not wait on an interactive form. */
export const confirmation = makeLocationNode({
  name: "test/compaction-confirmation",
  layer: Layer.effectDiscard(
    Effect.gen(function* () {
      const bus = yield* Bus.Service
      const forms = yield* Form.Service
      yield* bus.subscribe(Form.Event.Created).pipe(
        Stream.runForEach((event) =>
          event.data.form.metadata?.compaction === true
            ? forms.reply({ id: event.data.form.id, answer: { decision } }).pipe(Effect.ignore)
            : Effect.void,
        ),
        Effect.forkScoped({ startImmediately: true }),
      )
    }),
  ),
  deps: [Bus.node, Form.node],
})
