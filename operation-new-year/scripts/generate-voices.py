"""Generate the game's narration with Edge TTS. Run from any directory.
Install edge-tts first; each clip is validated before publishing the manifest.
"""
import asyncio, json, pathlib, subprocess, os
import edge_tts
ROOT=pathlib.Path(__file__).resolve().parents[1]
LINES=json.loads((ROOT/'scripts/voice-lines.json').read_text())
VOICE={'frost':('ru-RU-DmitryNeural','-12%','-8Hz'),'snow':('ru-RU-SvetlanaNeural','-3%','+4Hz'),'narrator':(os.environ.get('NARRATOR_EDGE_VOICE','ru-RU-DariyaNeural'),'-3%','+0Hz')}
# Use a genuinely distinct narrator. If unavailable, set NARRATOR_EDGE_VOICE
# to a verified multilingual voice that speaks Russian; do not silently reuse a hero.
async def main():
    available={v['ShortName'] for v in await edge_tts.list_voices()}
    for actor,(voice,_,_) in VOICE.items():
        if voice not in available: raise RuntimeError(f'{actor}: voice {voice} is unavailable; choose a verified Russian voice')
    if len({v[0] for v in VOICE.values()})!=3: raise RuntimeError('Three distinct voices required')
    directory=ROOT/'audio'/'voice'
    directory.mkdir(parents=True,exist_ok=True)
    for cue,line in LINES.items():
        voice,rate,pitch=VOICE[line['speaker']]
        dest=directory/(cue+'.mp3')
        temp=directory/(cue+'.tmp.mp3')
        try:
            await edge_tts.Communicate(line['text'],voice,rate=rate,pitch=pitch).save(str(temp))
            subprocess.run(['ffmpeg','-v','error','-i',str(temp),'-f','null','-'],check=True)
            if temp.stat().st_size<1000: raise ValueError(f'No audio: {cue}')
            temp.replace(dest)
        finally:
            temp.unlink(missing_ok=True)
    manifest={cue:'audio/voice/'+cue+'.mp3' for cue in LINES}
    (ROOT/'voice-manifest.js').write_text('window.QuestVoiceFiles = '+json.dumps(manifest,ensure_ascii=False,indent=2)+';\n')
asyncio.run(main())
