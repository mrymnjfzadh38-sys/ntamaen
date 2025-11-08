$u = @{ fullName='Admin User'; nationalCode='0000000000'; unitId='1'; roleId=1; password='password' }
try {
    $created = Invoke-RestMethod -Uri 'http://localhost:3001/api/users' -Method Post -ContentType 'application/json' -Body (ConvertTo-Json $u) -ErrorAction Stop
    $last = $created | Select-Object -Last 1
    Write-Output ("CREATED_ID:$($last.id)")
} catch {
    Write-Output "ERROR_CREATING_USER: $($_.Exception.Message)"
}
