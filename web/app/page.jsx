import VoiceDemo from './voice-demo'
import { audit, experiments } from './content'

export const dynamic = 'force-dynamic'

export default function Page() {
  const widget = process.env.LIVEKIT_EMBED_AGENT_ID?.trim()
  const agentId = /^CA_[A-Za-z0-9_-]+$/.test(widget ?? '') ? widget : null
  const sdkReady = Boolean(process.env.LIVEKIT_SDK_ENABLED === 'true' && process.env.LIVEKIT_URL && process.env.LIVEKIT_API_KEY && process.env.LIVEKIT_API_SECRET)
  const repository = process.env.PROJECT_REPOSITORY_URL
  return (
    <>
      <header className="nav shell">
        <a href="#" className="brand"><span className="mark" aria-hidden="true"><i/><i/><i/><i/></span> Activation Assistant</a>
        <nav aria-label="Page sections"><a href="#audit">Audit</a><a href="#experiments">Experiments</a>{repository && <a href={repository}>Source ↗</a>}</nav>
      </header>
      <main className="shell">
        <section className="hero" aria-labelledby="headline">
          <div className="intro">
            <p className="eyebrow"><span/> Independent LiveKit project</p>
            <h1 id="headline">From signup to first <em>voice agent.</em></h1>
            <p className="lede">An onboarding assistant that talks developers through their first LiveKit project, local voice test and Cloud deployment.</p>
            <div className="steps" aria-label="Activation milestones"><span>Create project</span><b>→</b><span>First voice turn</span><b>→</b><span>Deploy</span></div>
          </div>
          <VoiceDemo sdkReady={sdkReady} widgetReady={Boolean(agentId)} />
        </section>
        <section className="section" id="audit" aria-labelledby="audit-title">
          <div className="section-head"><p className="eyebrow">Onboarding audit</p><h2 id="audit-title">Where developers can get stuck</h2><p>Based on one new Cloud project and a review of LiveKit’s public docs.</p></div>
          <div className="cards">{audit.map(item => (
            <article key={item.title}><h3>{item.title}</h3><p><strong>Observed</strong> {item.observed}</p><p><strong>Hypothesis</strong> {item.hypothesis}</p></article>
          ))}</div>
          <div className="links"><a href="https://docs.livekit.io/agents/start/voice-ai/">Voice AI quickstart ↗</a><a href="https://docs.livekit.io/deploy/agents/quickstart/">Deployment docs ↗</a><a href="https://docs.livekit.io/deploy/admin/quotas-and-limits/">Cloud quotas ↗</a></div>
        </section>
        <section className="section" id="experiments" aria-labelledby="experiments-title">
          <div className="section-head"><p className="eyebrow">Growth experiments</p><h2 id="experiments-title">Measure the first real conversation</h2><p>Use a user utterance followed by an agent reply to mark a verified voice turn. Randomize by workspace and compare against the existing experience.</p></div>
          <div className="experiments">{experiments.map(item => (
            <article key={item.title}><h3>{item.title}</h3><dl><dt>Trigger</dt><dd>{item.trigger}</dd><dt>Hypothesis</dt><dd>{item.hypothesis}</dd><dt>Primary KPI</dt><dd>{item.metric}</dd><dt>Guardrails</dt><dd>{item.guardrail}</dd></dl><p className="events">{item.events}</p></article>
          ))}</div>
          <p className="measurement">Proposed event properties include workspace ID, project ID, onboarding path, local or Cloud runtime, error category and experiment variant. Deduplicate milestone events per workspace. Exclude audio, transcripts and secrets from analytics.</p>
        </section>
      </main>
      <footer className="shell footer"><span>Matthew Shelton</span><span>Independent project built with LiveKit</span></footer>
      {agentId && <script src="https://cloud.livekit.io/embed-popup.js" data-lk-agent={agentId} data-lk-color="#42e3b2" data-lk-theme="dark" defer />}
    </>
  )
}
