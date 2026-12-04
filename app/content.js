export const audit = [
  {
    title: 'Show what each path gets you',
    observed: 'After project creation, Cloud offers Agent Builder or an SDK path. The SDK setup dialog leads with CLI installation, authentication, scaffolding and cloud deployment. The docs quickstart breaks out the first voice test.',
    hypothesis: 'Make the first spoken reply the next checkpoint on either path. Give code-first developers the local test command before asking them to deploy.',
  },
  {
    title: 'Bring troubleshooting into the step',
    observed: 'The SDK modal sends developers to documentation for more detail. In the inspected modal, there was no inline help for a room that connects while the agent fails to join.',
    hypothesis: 'Offer a short diagnostic when dispatch stalls. Start with worker status, Cloud project and dispatch name before sending developers to a full guide.',
  },
  {
    title: 'Verify the deployment with a real turn',
    observed: 'The flow surfaces the deploy command. The public docs give developers a separate Agent Console to talk to their agent.',
    hypothesis: 'After a build succeeds, prompt the developer to test a fresh room and get a reply from the deployed worker. Use that event as a stronger activation signal than build success alone.',
  },
]

export const experiments = [
  {
    title: 'Offer voice help in context',
    trigger: 'On the code path, offer help after a dispatch failure or five minutes without a verified first turn.',
    hypothesis: 'A prompt tailored to the current step and error category helps more developers get their first spoken reply.',
    metric: 'Share of eligible workspaces with a verified first voice turn within 24 hours.',
    guardrail: 'Track help dismissals, failed sessions and time to first turn across both groups.',
    events: 'onboarding_help_shown · onboarding_help_started · first_voice_turn_verified',
  },
  {
    title: 'Follow up after the first local turn',
    trigger: '24 hours after a verified local voice turn, when the workspace still has no healthy deploy. Send one opt-in email and suppress it after deployment succeeds.',
    hypothesis: 'A direct deployment checklist helps developers who already proved the agent works locally.',
    metric: 'Share of eligible workspaces with a verified cloud voice turn within seven days.',
    guardrail: 'Track unsubscribes, duplicate sends and deployment failure rate.',
    events: 'first_voice_turn_verified · deployment_nudge_sent · agent_deployment_succeeded',
  },
  {
    title: 'Recommend upgrades from sustained usage',
    trigger: 'For an active Build workspace with a deployed agent, show plan guidance to an admin when usage exceeds 80% of a relevant quota and projects to reach it before reset.',
    hypothesis: 'An explanation tied to a real limit helps teams choose a plan before their workload is blocked.',
    metric: '14-day paid conversion among eligible workspaces.',
    guardrail: 'Track 30-day downgrades or refunds, support contacts and repeated prompt exposure.',
    events: 'quota_threshold_reached · upgrade_recommendation_shown · plan_upgraded',
  },
]
