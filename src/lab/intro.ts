import { Array, Option } from 'effect'
import { type Html, type HtmlBuilder } from 'foldkit/html'

import { catalogue } from '../domain/capabilities.ts'
import { iconView } from './icons.ts'
import { groundView } from './library.ts'
import { Message } from './message.ts'
import type { Model } from './model.ts'
import { stationNames } from './names.ts'
import {
  type StoryStep,
  route,
  stageNames,
  stepNumber,
  stepOf,
} from './story.ts'
import { tellView } from './tell.ts'
import { finishedRecord } from './update.ts'

type H = HtmlBuilder<Message>

// The front door: what MCP is, told in five scenes beside one changing
// drawing (tell.ts), then the route through the lab from easy to strange.

const stepRow = (model: Model, step: StoryStep, h: H): Html => {
  const first = catalogue.find(
    capability => capability.specimen === step.station,
  )
  return h.keyed('li')(
    step.station,
    [],
    [
      h.button(
        [
          h.Type('button'),
          h.Class('route-step'),
          h.OnClick(Message.SelectedStation({ station: step.station })),
        ],
        [
          h.span([h.Class('route-n')], [stepNumber(step.station)]),
          first === undefined ? h.empty : iconView(first.name, h),
          h.span(
            [h.Class('route-text')],
            [h.b([], [stationNames[step.station]]), h.span([], [step.idea])],
          ),
        ],
      ),
    ],
  )
}

const stages: ReadonlyArray<StoryStep['module']> = Array.dedupe(
  Array.map(route, step => step.module),
)

const routeView = (model: Model, h: H): Html =>
  h.div(
    [h.Class('route-stages')],
    Array.map(stages, stage =>
      h.keyed('section')(
        stage,
        [
          h.Class(
            `route-stage ${stage === 'around' || stage === 'yours' ? 'aside' : ''}`,
          ),
        ],
        [
          h.h3([h.Class('route-stage-name')], [stageNames[stage]]),
          h.ol(
            [h.Class('route-list')],
            Array.map(
              Array.filter(route, step => step.module === stage),
              step => stepRow(model, step, h),
            ),
          ),
        ],
      ),
    ),
  )

export const introView = (model: Model, h: H): Html =>
  h.main(
    [h.Class('intro'), h.AriaLabel('What is MCP?')],
    [
      h.div(
        [h.Class('intro-head')],
        [
          h.p([h.Class('kicker')], ['MCP Lab']),
          h.h1([h.Class('intro-title')], ['What is MCP?']),
          h.p(
            [h.Class('intro-lede')],
            [
              'MCP, the Model Context Protocol, is how an AI app finds out what another program can do for it, and then asks it to do it. Five short scenes; scroll, and the drawing changes with the story.',
            ],
          ),
          groundView(h, 'page'),
        ],
      ),
      tellView(model, h),
      h.div(
        [h.Class('intro-route')],
        [
          h.div(
            [h.Class('intro-route-head')],
            [h.h2([], ['The route: up the ladder, one slot at a time'])],
          ),
          h.p(
            [h.Class('tb-note')],
            [
              'Each step is one server: one idea, one thing to try, one thing to notice. Everything runs in this page; the data is made up, the MCP messages are real.',
            ],
          ),
          routeView(model, h),
        ],
      ),
    ],
  )

// The story card used to be one dark block above the drawing: step counter,
// dots, Back/Next, the idea, Try this and What to notice, all stacked between
// the question and the picture. It is split up now. The counter and the
// nav go to the titlebar, where they stay in view; Try this sits with the
// controls it names; What to notice waits until there is a run to notice it
// on. The idea line is gone: the specimen's own question says it better and
// says it first.

// In the titlebar: where you are on the route, and the way on.
export const stepNavView = (model: Model, h: H): Html => {
  const index = stepOf(model.station)
  const step = route[index]
  if (step === undefined) {
    return h.empty
  }
  const next = route[index + 1]
  const where = `Step ${String(index + 1).padStart(2, '0')} of ${route.length} · ${stageNames[step.module]}`
  return h.div(
    [h.Class('story-nav'), h.Role('group'), h.AriaLabel(where)],
    [
      // The titlebar is only as wide as the bench — 936px inside the
      // padding at 1512 — and "Next: A tool that moves something" is a wide
      // button, so there is no room for a row of dots as well. The sidebar
      // is the progress indicator: it lists all sixteen steps with this one
      // marked, and it never scrolls away. So this is just the counter, kept
      // short because the crumb beside it already names the step and the
      // sidebar already names the stage. The long form stays on the group
      // and on the tooltip.
      h.span(
        [h.Class('story-step'), h.Title(where)],
        [`${String(index + 1).padStart(2, '0')} / ${route.length}`],
      ),
      h.button(
        [
          h.Type('button'),
          h.Class('btn ghost small'),
          h.Disabled(index === 0),
          h.OnClick(Message.ClickedRouteStep({ direction: 'back' })),
        ],
        ['Back'],
      ),
      h.button(
        [
          h.Type('button'),
          h.Class('btn small'),
          h.Disabled(next === undefined),
          h.OnClick(Message.ClickedRouteStep({ direction: 'next' })),
        ],
        [
          next === undefined
            ? 'End of the route'
            : `Next: ${stationNames[next.station]}`,
        ],
      ),
    ],
  )
}

// Last in the controls row, on its own line under the bend buttons: the one
// thing to do here, within a glance of the buttons that do it.
export const tryThisView = (model: Model, h: H): Html => {
  const step = route[stepOf(model.station)]
  return step === undefined
    ? h.empty
    : h.p(
        [h.Class('tb-tryline')],
        [h.b([], ['Try this: ']), step.tryThis],
      )
}

// In the tray, once something has run: the payoff. Before a run it would be
// the answer printed above the question, so it is not rendered at all. What
// it describes is the run that Try this asks for, which is not necessarily
// the run that just happened, so it says which one it means.
export const noticeView = (model: Model, h: H): Html => {
  const step = route[stepOf(model.station)]
  if (step === undefined || Option.isNone(finishedRecord(model.run))) {
    return h.empty
  }
  return h.details(
    [h.Class('fold tb-notice')],
    [
      h.summary([], ['What to notice']),
      h.p([], [step.notice]),
      h.p(
        [h.Class('tb-note')],
        [`Written for the run in Try this: ${step.tryThis}`],
      ),
    ],
  )
}
