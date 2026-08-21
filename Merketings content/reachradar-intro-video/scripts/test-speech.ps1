Add-Type -AssemblyName System.Speech

$s = New-Object System.Speech.Synthesis.SpeechSynthesizer
$voiceNames = $s.GetInstalledVoices() | ForEach-Object { $_.VoiceInfo.Name }
Write-Host ($voiceNames -join ", ")

$memory = New-Object System.IO.MemoryStream
$s.SetOutputToWaveStream($memory)
$s.SelectVoice("Microsoft Zira")
$s.Speak("Hello from ReachRadar")
$bytes = $memory.ToArray()
[System.IO.File]::WriteAllBytes((Join-Path (Split-Path -Parent $PSScriptRoot) "public\\voiceover\\speech-test.wav"), $bytes)
Write-Host "ok"
