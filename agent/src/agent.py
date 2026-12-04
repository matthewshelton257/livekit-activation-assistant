"""A named voice agent adapted from LiveKit's official Python starter."""

from pathlib import Path

from dotenv import load_dotenv
from livekit.agents import Agent, AgentServer, AgentSession, JobContext, cli, inference

load_dotenv(".env.local")

INSTRUCTIONS = Path(__file__).with_name("instructions.txt").read_text(encoding="utf-8")
server = AgentServer()


@server.rtc_session(agent_name="activation-assistant")
async def activation_assistant(ctx: JobContext) -> None:
    session = AgentSession(
        stt=inference.STT(model="assemblyai/assemblyai-stt-3-7-realtime-agent"),
        llm=inference.LLM(model="google/gemma-4-31b-it"),
        tts=inference.TTS(
            model="fishaudio/s2.1-pro", voice="fa4c9eb3dccc4806b382b40d61c6b10a"
        ),
        turn_handling={"turn_detection": inference.TurnDetector()},
    )
    await session.start(room=ctx.room, agent=Agent(instructions=INSTRUCTIONS))
    await ctx.connect()
    await session.say(
        "Hi, I’m the Activation Assistant. Have you created a Cloud project, "
        "run an agent locally, or are you ready to deploy?"
    )


if __name__ == "__main__":
    cli.run_app(server)
