$projectRoot = Split-Path -Parent $PSScriptRoot
$voiceoverDir = Join-Path $projectRoot "public\\voiceover"
$manifestPath = Join-Path $projectRoot "src\\voiceover-manifest.ts"

New-Item -ItemType Directory -Force -Path $voiceoverDir | Out-Null

$scenes = @(
  @{ id = "market-shift"; file = "scene-01-market-shift.wav"; text = "AI is becoming the new homepage for discovery."; durationInFrames = 120 },
  @{ id = "buyer-behavior"; file = "scene-02-buyer-behavior.wav"; text = "Before someone visits your website, they ask AI what to trust, what to buy, and who to choose."; durationInFrames = 180 },
  @{ id = "brand-intro"; file = "scene-03-brand-intro.wav"; text = "ReachRadar is being built for that moment."; durationInFrames = 112 },
  @{ id = "signal-explainer"; file = "scene-04-signal-explainer.wav"; text = "It helps brands understand where they appear, which competitors get named instead, and what sources shape the answer."; durationInFrames = 185 },
  @{ id = "vision"; file = "scene-05-vision.wav"; text = "Because winning search will not be enough. Brands will need to earn visibility inside AI."; durationInFrames = 158 },
  @{ id = "cta"; file = "scene-06-cta.wav"; text = "This is ReachRadar, built in public for teams that want to understand and improve their AI presence early."; durationInFrames = 191 }
)

$voice = New-Object -ComObject SAPI.SpVoice
$voice.Rate = -1
$voice.Volume = 100
$zira = $voice.GetVoices() | Where-Object { $_.GetDescription() -match "Zira" } | Select-Object -First 1

if ($null -ne $zira) {
  $voice.Voice = $zira
}

$manifestObjects = @()

foreach ($scene in $scenes) {
  $outputPath = Join-Path $voiceoverDir $scene.file
  $stream = New-Object -ComObject SAPI.SpFileStream
  $stream.Open($outputPath, 3, $false)
  $voice.AudioOutputStream = $stream
  [void]$voice.Speak($scene.text)
  $stream.Close()

  $manifestObjects += [ordered]@{
    id = $scene.id
    src = "voiceover/$($scene.file)"
    text = $scene.text
    durationInFrames = $scene.durationInFrames
  }
}

$json = $manifestObjects | ConvertTo-Json -Depth 4
$content = @"
export const VOICEOVER_TRACKS = $json as const;

export const TOTAL_FRAMES = VOICEOVER_TRACKS.reduce(
  (sum, track) => sum + track.durationInFrames,
  0,
);
"@

Set-Content -LiteralPath $manifestPath -Value $content
Write-Host "Voiceover manifest updated."
