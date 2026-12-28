# Máy nghe lại các bản đọc tiếng Anh vừa tạo, cho biết nghe ra chữ gì, chắc bao nhiêu. cong-cu/tao-giong.py gọi file này.
# Vào: thư mục có nguphap.xml (những câu máy được phép đoán, kèm phiên âm kiểu Anh) và danh sách file .wav trong ds.txt. Ra: ket-qua.json, mỗi file một cặp [chữ, điểm].
param([string]$ThuMuc)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Speech
$may = New-Object System.Speech.Recognition.SpeechRecognitionEngine((New-Object System.Globalization.CultureInfo('en-US')))
$may.UpdateRecognizerSetting('CFGConfidenceRejectionThreshold', 0)
$may.LoadGrammar((New-Object System.Speech.Recognition.Grammar((Join-Path $ThuMuc 'nguphap.xml'))))
$ra = @(foreach ($f in [System.IO.File]::ReadAllLines((Join-Path $ThuMuc 'ds.txt'))) {
  $may.SetInputToWaveFile((Join-Path $ThuMuc $f)); $k = $may.Recognize(); $may.SetInputToNull()
  if ($k) { [pscustomobject]@{ c = $k.Text; d = [math]::Round($k.Confidence, 3) } } else { [pscustomobject]@{ c = ''; d = 0 } }
})
[System.IO.File]::WriteAllText((Join-Path $ThuMuc 'ket-qua.json'), (ConvertTo-Json -InputObject $ra -Depth 3), (New-Object System.Text.UTF8Encoding($false)))
