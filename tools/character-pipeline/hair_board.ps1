$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$out = (Resolve-Path (Join-Path $PSScriptRoot '../../docs/evidence/phase-3b/khanh-linh/revision-02')).Path
$board = New-Object Drawing.Bitmap 960,2000
$g = [Drawing.Graphics]::FromImage($board)
$font = New-Object Drawing.Font 'Segoe UI',14
try {
    $g.Clear([Drawing.Color]::FromArgb(42,42,42))
    $i = 0
    foreach ($variant in 'A','B','C') {
        $x = $i * 320
        $title = @('A  Classic Executive','B  Modern Executive Assistant','C  Elegant Soft Waves')[$i]
        $g.DrawString($title,$font,[Drawing.Brushes]::White,$x+4,8)
        $j = 0
        foreach ($view in 'front','three-quarter','profile','body-front','body-three-quarter','back') {
            $img = [Drawing.Image]::FromFile("$out\$variant\$view.png")
            try {
                $w = [int](320 * $img.Width / $img.Height)
                $g.DrawImage($img,[int]($x+(320-$w)/2),[int](52+320*$j),$w,320)
            } finally { $img.Dispose() }
            $j++
        }
        $i++
    }
    $board.Save("$out\comparison.png",[Drawing.Imaging.ImageFormat]::Png)
} finally { $font.Dispose(); $g.Dispose(); $board.Dispose() }