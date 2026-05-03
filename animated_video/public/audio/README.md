# LocalBiz Video Audio Assets

This folder holds the audio files used by the Remotion product video.

Expected files:

- `background.mp3`
- `voiceover.mp3` optional, disabled by default
- `click.mp3`
- `pop.mp3`
- `whoosh.mp3`
- `message.mp3`
- `typing.mp3`
- `success.mp3`

Audio is controlled from `src/data/audioCues.ts`.

If a file is missing, set its `enabled` value to `false` in `audioCues.ts` before rendering. The bundled generated sounds are original synthetic placeholders, so you can replace them with your own royalty-free audio files using the same filenames.
