this is for testing backend with powershell, in case you dont have postman
1- login
$body = @{ username="demo"; password="demo" } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri http://localhost:8080/api/auth/lms-login -ContentType "application/json" -Body $body -SessionVariable s
Invoke-RestMethod -Uri http://localhost:8080/api/auth/me -WebSession $s
Invoke-RestMethod -Method Post -Uri http://localhost:8080/api/auth/logout -WebSession $s
Invoke-RestMethod -Uri http://localhost:8080/api/auth/me -WebSession $s

2- get tasks and modules
$b = "http://localhost:8080/api"
Invoke-RestMethod -Method Post -Uri "$b/lms/import" -WebSession $s
Invoke-RestMethod -Uri "$b/tasks" -WebSession $s | Format-Table
Invoke-RestMethod -Uri "$b/modules/analysis" -WebSession $s | ConvertTo-Json -Depth 4
Invoke-RestMethod -Method Post -Uri "$b/schedule/generate" -WebSession $s | ConvertTo-Json -Depth 4

-GEMINI API KEY
You'll have to ask me (Roosara) for the api key since it automatically revokes whenever commited in plain text