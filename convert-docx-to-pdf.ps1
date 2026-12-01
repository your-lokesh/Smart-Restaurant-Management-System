$word = $null
$doc = $null
try {
    $word = New-Object -ComObject Word.Application
    $word.Visible = $false
    $word.DisplayAlerts = [Microsoft.Office.Interop.Word.WdAlertLevel]::wdAlertsNone
    
    $docPath = [System.IO.Path]::GetFullPath("Smart_Restaurant_Management_System_Synopsis.docx")
    $pdfPath = [System.IO.Path]::GetFullPath("Smart_Restaurant_Management_System_Synopsis.pdf")
    
    Write-Host "Opening document: $docPath"
    $doc = $word.Documents.Open($docPath, $false, $true) # read-only
    
    Write-Host "Exporting to PDF: $pdfPath"
    # wdExportFormatPDF = 17
    $doc.ExportAsFixedFormat($pdfPath, 17)
    
    Write-Host "Closing document..."
    $doc.Close(0) # wdDoNotSaveChanges = 0
    $doc = $null
    
    $word.Quit()
    $word = $null
    
    if (Test-Path $pdfPath) {
        $fileInfo = Get-Item $pdfPath
        Write-Host "SUCCESS: PDF generated successfully ($($fileInfo.Length) bytes) at: $pdfPath"
    } else {
        Write-Host "FAILED: PDF file not found."
    }
} catch {
    Write-Host "ERROR: $($_.Exception.Message)"
} finally {
    if ($doc -ne $null) {
        try { $doc.Close(0) } catch {}
    }
    if ($word -ne $null) {
        try { $word.Quit() } catch {}
    }
    [System.GC]::Collect()
    [System.GC]::WaitForPendingFinalizers()
}
