@echo off
REM AI Learning Platform - Maven Installation Script
REM This script downloads and installs Maven 3.9.4 for Windows

echo ======================================================
echo AI Learning Platform - Maven Auto-Installer
echo ======================================================
echo.

REM Check if Maven is already installed
echo Checking if Maven is already installed...
mvn -version >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo Maven is already installed.
    mvn -version
    goto end
)

echo Maven not found. Proceeding with installation...
echo.

REM Create Maven directory
if not exist "C:\apache-maven" (
    mkdir C:\apache-maven
    echo Created C:\apache-maven directory
) else (
    echo C:\apache-maven directory already exists
)

REM Download Maven using PowerShell
echo Downloading Maven 3.9.4...
echo This may take a few minutes...
echo.

powershell -Command ^
    "try { ^
        $url = 'https://archive.apache.org/dist/maven/maven-3/3.9.4/binaries/apache-maven-3.9.4-bin.zip'; ^
        $output = 'C:\apache-maven\maven.zip'; ^
        [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; ^
        (New-Object System.Net.WebClient).DownloadFile($url, $output); ^
        echo 'Download completed successfully'; ^
    } catch { ^
        echo 'Error: Failed to download Maven'; ^
        echo 'Please check your internet connection and try again'; ^
        exit 1; ^
    }"

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ERROR: Failed to download Maven
    echo Please download manually from: https://maven.apache.org/download.cgi
    goto end
)

REM Extract Maven
echo.
echo Extracting Maven...
powershell -Command ^
    "try { ^
        Add-Type -AssemblyName System.IO.Compression.FileSystem; ^
        [System.IO.Compression.ZipFile]::ExtractToDirectory('C:\apache-maven\maven.zip', 'C:\apache-maven'); ^
        echo 'Extraction completed'; ^
    } catch { ^
        echo 'Error: Failed to extract Maven'; ^
        exit 1; ^
    }"

if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Failed to extract Maven
    goto end
)

REM Move extracted folder to correct location
echo Moving Maven to correct location...
for /d %%d in (C:\apache-maven\apache-maven-*) do (
    move "%%d\*" "C:\apache-maven\" >nul 2>&1
    rmdir "%%d"
)

REM Delete zip file
del "C:\apache-maven\maven.zip"

REM Add to Path
echo.
echo Adding Maven to System PATH...
powershell -Command ^
    "try { ^
        $currentPath = [Environment]::GetEnvironmentVariable('Path', 'User'); ^
        if ($currentPath -notmatch 'apache-maven') { ^
            [Environment]::SetEnvironmentVariable('Path', $currentPath + ';C:\apache-maven\bin', 'User'); ^
            echo 'PATH updated successfully'; ^
        } else { ^
            echo 'Maven already in PATH'; ^
        } ^
    } catch { ^
        echo 'Error: Failed to update PATH'; ^
    }"

echo.
echo ======================================================
echo Maven installation completed!
echo ======================================================
echo.
echo You may need to:
echo 1. Close and reopen Command Prompt for changes to take effect
echo 2. Then verify with: mvn -version
echo.
echo Maven installation directory: C:\apache-maven
echo.

:end
pause
