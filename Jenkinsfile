// ═══════════════════════════════════════════════════════════════
// Jenkinsfile — Master CI/CD Pipeline (macOS / Windows)
// Playwright TypeScript Framework
// Naveen Automation Labs
// ═══════════════════════════════════════════════════════════════
// Reports per stage (3 reports × 4 envs = 12 total):
//   1. PW HTML Report    → reports-{env}/html/
//   2. Allure Report     → reports-{env}/allure/
//   3. ReportingLabs     → reports-{env}/reportinglabs/
// ═══════════════════════════════════════════════════════════════

pipeline {
    agent any

    tools {
        nodejs 'NodeJS-22'
        maven 'Maven-3.10'
        jdk 'JDK-21'
        allure 'Allure'
    }

    parameters {
        choice(
            name: 'ENVIRONMENT',
            choices: ['QA', 'dev', 'stage', 'Prod'],
            description: 'Select environment to run tests'
        )
        choice(
            name: 'BROWSER',
            choices: ['chromium', 'firefox', 'webkit'],
            description: 'Select browser'
        )
        choice(
            name: 'TEST_SUITE',
            choices: ['all', 'smoke', 'regression', 'api-smoke'],
            description: 'Select test suite'
        )
    }

    environment {
        SLACK_CHANNEL = '#general'
        EMAIL_RECIPIENTS = 'adithautomation@gmail.com,adithtraining@gmail.com','mailto@adithautomation.in'
    }

    options {
        timeout(time: 30, unit: 'MINUTES')
        timestamps()
        buildDiscarder(logRotator(numToKeepStr: '20'))
        disableConcurrentBuilds()
    }

    stages {

        // ═════════════════════════════════════════════════
        // STAGE 1: BUILD APP + UNIT TESTS
        // ═════════════════════════════════════════════════
        stage('Build & Unit Tests') {
            steps {
                echo "========================================="
                echo "  Building App + Running Unit Tests"
                echo "========================================="
                dir('dev-app') {
                    git url: 'https://github.com/jglick/simple-maven-project-with-tests.git',
                        branch: 'master'
                    script {
                        if (isUnix()) {
                            sh 'mvn clean install -Dmaven.test.failure.ignore=true'
                        } else {
                            bat 'call mvn clean install -Dmaven.test.failure.ignore=true'
                        }
                    }
                }
            }
            post {
                always {
                    junit 'dev-app/target/surefire-reports/*.xml'
                }
            }
        }

        // ═════════════════════════════════════════════════
        // STAGE 2: INSTALL PLAYWRIGHT DEPENDENCIES
        // ═════════════════════════════════════════════════
        stage('Install Dependencies') {
            steps {
                echo "========================================="
                echo "  Installing Playwright Dependencies"
                echo "========================================="
                dir('qa-tests') {
                    git url: 'https://github.com/adith442864/OpencartWebAPIFramework_2026.git',
                        branch: 'master'
                    script {
                        if (isUnix()) {
                            sh '''
                                echo "===== System Information ====="
                                uname -s
                                uname -m
                                if [ "$(uname -s)" = "Darwin" ]; then
                                    sw_vers
                                fi

                                echo "===== NodeJS and NPM Information ====="
                                command -v node
                                node --version
                                command -v npm
                                npm --version
                                npm ci

                                if [ "$(uname -s)" = "Darwin" ]; then
                                    case "$(sw_vers -productVersion)" in
                                        12|12.*)
                                            echo "===== macOS Monterey: Installing Playwright 1.61.0 ====="
                                            npm install --no-save --include=dev @playwright/test@1.61.0 playwright@1.61.0 playwright-core@1.61.0
                                            ;;
                                    esac
                                fi

                                echo "===== Allure Reporter Dependency ====="
                                npm ls allure-playwright || echo "WARNING: allure-playwright is missing or invalid"
                                echo "===== Playwright Version ====="
                                npx playwright --version
                                echo "===== Installing Chromium Browser ====="
                                npx playwright install --with-deps chromium
                            '''
                        } else {
                            bat '''
                                @echo off
                                echo ===== Windows System Information =====
                                ver
                                echo Architecture: %PROCESSOR_ARCHITECTURE%
                                echo ===== NodeJS and NPM Information =====
                                where node || exit /b 1
                                node --version || exit /b 1
                                where npm || exit /b 1
                                call npm --version || exit /b 1
                                call npm ci || exit /b 1
                                echo ===== Allure Reporter Dependency =====
                                call npm ls allure-playwright || echo WARNING: allure-playwright is missing or invalid
                                echo ===== Playwright Version =====
                                call npx playwright --version || exit /b 1
                                echo ===== Installing Chromium Browser =====
                                call npx playwright install --with-deps chromium || exit /b 1
                            '''
                        }
                    }
                }
            }
        }

        // ═════════════════════════════════════════════════
        // STAGE 3: DEPLOY DEV + SANITY
        // ═════════════════════════════════════════════════
        stage('Deploy to DEV') {
            steps {
                echo "========================================="
                echo "  Deploying to DEV..."
                echo "========================================="
                echo "DEV deployment complete ✅"
            }
        }

        stage('DEV - Sanity Tests') {
            steps {
                echo "========================================="
                echo "  Running SANITY @smoke on DEV"
                echo "========================================="
                dir('qa-tests') {
                    script {
                        if (isUnix()) {
                            sh 'rm -rf allure-results reports reporting-labs'
                        } else {
                            bat '''
                                if exist allure-results (rmdir /s /q allure-results || exit /b 1)
                                if exist reports (rmdir /s /q reports || exit /b 1)
                                if exist reporting-labs (rmdir /s /q reporting-labs || exit /b 1)
                            '''
                        }
                    }
                    withCredentials([
                        usernamePassword(credentialsId: 'dev-credentials',
                            usernameVariable: 'USERNAME', passwordVariable: 'PASSWORD'),
                        string(credentialsId: 'api-token', variable: 'API_TOKEN'),
                        string(credentialsId: 'oauth-client-id', variable: 'OAUTH_CLIENT_ID'),
                        string(credentialsId: 'oauth-client-secret', variable: 'OAUTH_CLIENT_SECRET'),
                        string(credentialsId: 'dev-base-url', variable: 'BASE_URL'),
                        string(credentialsId: 'api-base-url', variable: 'API_BASE_URL')
                    ]) {
                        withEnv(['ENV=dev', 'GRANT_TYPE=client_credentials']) {
                            script {
                                if (isUnix()) {
                                    sh 'npx playwright test --project=chromium --grep @smoke'
                                } else {
                                    bat 'call npx playwright test --project=chromium --grep @smoke'
                                }
                            }
                        }
                    }
                }
            }
            post {
                always {
                    script {
                        dir('reports-dev') {
                            deleteDir()
                        }
                        if (isUnix()) { sh 'mkdir -p reports-dev' } else { bat 'if not exist reports-dev mkdir reports-dev' }
                        def htmlReady = false
                        def allureReady = false
                        def reportinglabsReady = false
                        if (fileExists('qa-tests/reports/html-report/index.html')) {
                            echo 'Collecting Playwright HTML report from qa-tests/reports/html-report'
                            if (isUnix()) {
                                htmlReady = sh(script: 'mkdir -p reports-dev/html && cp -R qa-tests/reports/html-report/. reports-dev/html/', returnStatus: true) == 0
                            } else {
                                htmlReady = bat(script: 'xcopy qa-tests\\reports\\html-report reports-dev\\html /E /I /Y /Q', returnStatus: true) == 0
                            }
                        } else {
                            echo 'WARNING: qa-tests/reports/html-report/index.html was not generated.'
                        }
                        if (fileExists('qa-tests/reporting-labs/index.html')) {
                            echo 'Collecting ReportingLabs report from qa-tests/reporting-labs'
                            if (isUnix()) {
                                reportinglabsReady = sh(script: 'mkdir -p reports-dev/reportinglabs && cp -R qa-tests/reporting-labs/. reports-dev/reportinglabs/', returnStatus: true) == 0
                            } else {
                                reportinglabsReady = bat(script: 'xcopy qa-tests\\reporting-labs reports-dev\\reportinglabs /E /I /Y /Q', returnStatus: true) == 0
                            }
                        } else {
                            echo 'WARNING: qa-tests/reporting-labs/index.html was not generated.'
                        }
                        if (fileExists('qa-tests/allure-results')) {
                            echo 'Checking Allure raw test results and CLI'
                            def rawResultsReady = false
                            if (isUnix()) {
                                rawResultsReady = sh(script: 'node -e "const fs=require(\'fs\'); const n=fs.readdirSync(\'qa-tests/allure-results\').filter(x=>x.endsWith(\'-result.json\')).length; console.log(\'Allure raw result files: \'+n); process.exit(n?0:1)"', returnStatus: true) == 0
                            } else {
                                rawResultsReady = bat(script: 'node -e "const fs=require(\'fs\'); const n=fs.readdirSync(\'qa-tests/allure-results\').filter(x=>x.endsWith(\'-result.json\')).length; console.log(\'Allure raw result files: \'+n); process.exit(n?0:1)"', returnStatus: true) == 0
                            }
                            if (rawResultsReady) {
                                echo 'Generating Allure report from qa-tests/allure-results'
                                if (isUnix()) {
                                    allureReady = sh(script: 'java -version && allure --version && allure generate qa-tests/allure-results --clean -o reports-dev/allure', returnStatus: true) == 0
                                } else {
                                    allureReady = bat(script: 'java -version && call allure --version && call allure generate qa-tests\\allure-results --clean -o reports-dev\\allure', returnStatus: true) == 0
                                }
                                if (!allureReady) {
                                    echo 'WARNING: Allure CLI generation failed; inspect the command output immediately above.'
                                }
                            } else {
                                echo 'WARNING: No Allure *-result.json files found. Check the allure-playwright reporter configuration and test execution.'
                            }
                        } else {
                            echo 'WARNING: qa-tests/allure-results was not generated. Check allure-playwright in the active Playwright configuration.'
                        }

                        if (htmlReady && fileExists('reports-dev/html/index.html')) {
                            publishHTML(target: [
                                reportName: 'DEV Sanity - PW HTML Report',
                                reportDir: 'reports-dev/html',
                                reportFiles: 'index.html',
                                keepAll: true,
                                alwaysLinkToLastBuild: true,
                                allowMissing: false
                            ])
                        } else {
                            unstable('Missing or incomplete report: DEV Sanity - PW HTML Report (reports-dev/html/index.html)')
                        }
                        if (allureReady && fileExists('reports-dev/allure/index.html')) {
                            publishHTML(target: [
                                reportName: 'DEV Sanity - Allure Report',
                                reportDir: 'reports-dev/allure',
                                reportFiles: 'index.html',
                                keepAll: true,
                                alwaysLinkToLastBuild: true,
                                allowMissing: false
                            ])
                        } else {
                            unstable('Missing or incomplete report: DEV Sanity - Allure Report (reports-dev/allure/index.html)')
                        }
                        if (reportinglabsReady && fileExists('reports-dev/reportinglabs/index.html')) {
                            publishHTML(target: [
                                reportName: 'DEV Sanity - ReportingLabs Report',
                                reportDir: 'reports-dev/reportinglabs',
                                reportFiles: 'index.html',
                                keepAll: true,
                                alwaysLinkToLastBuild: true,
                                allowMissing: false
                            ])
                        } else {
                            unstable('Missing or incomplete report: DEV Sanity - ReportingLabs Report (reports-dev/reportinglabs/index.html)')
                        }
                    }
                }
            }
        }

        // ═════════════════════════════════════════════════
        // STAGE 4: DEPLOY QA + REGRESSION
        // ═════════════════════════════════════════════════
        stage('Deploy to QA') {
            steps {
                echo "========================================="
                echo "  Deploying to QA..."
                echo "========================================="
                echo "QA deployment complete ✅"
            }
        }

        stage('QA - Regression Tests') {
            steps {
                echo "========================================="
                echo "  Running REGRESSION (all tests) on QA"
                echo "========================================="
                dir('qa-tests') {
                    script {
                        if (isUnix()) {
                            sh 'rm -rf allure-results reports reporting-labs'
                        } else {
                            bat '''
                                if exist allure-results (rmdir /s /q allure-results || exit /b 1)
                                if exist reports (rmdir /s /q reports || exit /b 1)
                                if exist reporting-labs (rmdir /s /q reporting-labs || exit /b 1)
                            '''
                        }
                    }
                    withCredentials([
                        usernamePassword(credentialsId: 'qa-credentials',
                            usernameVariable: 'USERNAME', passwordVariable: 'PASSWORD'),
                        string(credentialsId: 'api-token', variable: 'API_TOKEN'),
                        string(credentialsId: 'oauth-client-id', variable: 'OAUTH_CLIENT_ID'),
                        string(credentialsId: 'oauth-client-secret', variable: 'OAUTH_CLIENT_SECRET'),
                        string(credentialsId: 'qa-base-url', variable: 'BASE_URL'),
                        string(credentialsId: 'api-base-url', variable: 'API_BASE_URL')
                    ]) {
                        withEnv(['ENV=qa', 'GRANT_TYPE=client_credentials']) {
                            script {
                                if (isUnix()) {
                                    echo '===== QA: Discovering all Chromium tests ====='
                                    sh 'npx playwright test --project=chromium --forbid-only --list'
                                    echo '===== QA: Running the full Chromium regression suite ====='
                                    sh 'npx playwright test --project=chromium --forbid-only --max-failures=0'
                                } else {
                                    echo '===== QA: Discovering all Chromium tests ====='
                                    bat 'call npx playwright test --project=chromium --forbid-only --list'
                                    echo '===== QA: Running the full Chromium regression suite ====='
                                    bat 'call npx playwright test --project=chromium --forbid-only --max-failures=0'
                                }
                            }
                        }
                    }
                }
            }
            post {
                always {
                    script {
                        dir('reports-qa') {
                            deleteDir()
                        }
                        if (isUnix()) { sh 'mkdir -p reports-qa' } else { bat 'if not exist reports-qa mkdir reports-qa' }
                        def htmlReady = false
                        def allureReady = false
                        def reportinglabsReady = false
                        if (fileExists('qa-tests/reports/html-report/index.html')) {
                            echo 'Collecting Playwright HTML report from qa-tests/reports/html-report'
                            if (isUnix()) {
                                htmlReady = sh(script: 'mkdir -p reports-qa/html && cp -R qa-tests/reports/html-report/. reports-qa/html/', returnStatus: true) == 0
                            } else {
                                htmlReady = bat(script: 'xcopy qa-tests\\reports\\html-report reports-qa\\html /E /I /Y /Q', returnStatus: true) == 0
                            }
                        } else {
                            echo 'WARNING: qa-tests/reports/html-report/index.html was not generated.'
                        }
                        if (fileExists('qa-tests/reporting-labs/index.html')) {
                            echo 'Collecting ReportingLabs report from qa-tests/reporting-labs'
                            if (isUnix()) {
                                reportinglabsReady = sh(script: 'mkdir -p reports-qa/reportinglabs && cp -R qa-tests/reporting-labs/. reports-qa/reportinglabs/', returnStatus: true) == 0
                            } else {
                                reportinglabsReady = bat(script: 'xcopy qa-tests\\reporting-labs reports-qa\\reportinglabs /E /I /Y /Q', returnStatus: true) == 0
                            }
                        } else {
                            echo 'WARNING: qa-tests/reporting-labs/index.html was not generated.'
                        }
                        if (fileExists('qa-tests/allure-results')) {
                            echo 'Checking Allure raw test results and CLI'
                            def rawResultsReady = false
                            if (isUnix()) {
                                rawResultsReady = sh(script: 'node -e "const fs=require(\'fs\'); const n=fs.readdirSync(\'qa-tests/allure-results\').filter(x=>x.endsWith(\'-result.json\')).length; console.log(\'Allure raw result files: \'+n); process.exit(n?0:1)"', returnStatus: true) == 0
                            } else {
                                rawResultsReady = bat(script: 'node -e "const fs=require(\'fs\'); const n=fs.readdirSync(\'qa-tests/allure-results\').filter(x=>x.endsWith(\'-result.json\')).length; console.log(\'Allure raw result files: \'+n); process.exit(n?0:1)"', returnStatus: true) == 0
                            }
                            if (rawResultsReady) {
                                echo 'Generating Allure report from qa-tests/allure-results'
                                if (isUnix()) {
                                    allureReady = sh(script: 'java -version && allure --version && allure generate qa-tests/allure-results --clean -o reports-qa/allure', returnStatus: true) == 0
                                } else {
                                    allureReady = bat(script: 'java -version && call allure --version && call allure generate qa-tests\\allure-results --clean -o reports-qa\\allure', returnStatus: true) == 0
                                }
                                if (!allureReady) {
                                    echo 'WARNING: Allure CLI generation failed; inspect the command output immediately above.'
                                }
                            } else {
                                echo 'WARNING: No Allure *-result.json files found. Check the allure-playwright reporter configuration and test execution.'
                            }
                        } else {
                            echo 'WARNING: qa-tests/allure-results was not generated. Check allure-playwright in the active Playwright configuration.'
                        }

                        if (htmlReady && fileExists('reports-qa/html/index.html')) {
                            publishHTML(target: [
                                reportName: 'QA Regression - PW HTML Report',
                                reportDir: 'reports-qa/html',
                                reportFiles: 'index.html',
                                keepAll: true,
                                alwaysLinkToLastBuild: true,
                                allowMissing: false
                            ])
                        } else {
                            unstable('Missing or incomplete report: QA Regression - PW HTML Report (reports-qa/html/index.html)')
                        }
                        if (allureReady && fileExists('reports-qa/allure/index.html')) {
                            publishHTML(target: [
                                reportName: 'QA Regression - Allure Report',
                                reportDir: 'reports-qa/allure',
                                reportFiles: 'index.html',
                                keepAll: true,
                                alwaysLinkToLastBuild: true,
                                allowMissing: false
                            ])
                        } else {
                            unstable('Missing or incomplete report: QA Regression - Allure Report (reports-qa/allure/index.html)')
                        }
                        if (reportinglabsReady && fileExists('reports-qa/reportinglabs/index.html')) {
                            publishHTML(target: [
                                reportName: 'QA Regression - ReportingLabs Report',
                                reportDir: 'reports-qa/reportinglabs',
                                reportFiles: 'index.html',
                                keepAll: true,
                                alwaysLinkToLastBuild: true,
                                allowMissing: false
                            ])
                        } else {
                            unstable('Missing or incomplete report: QA Regression - ReportingLabs Report (reports-qa/reportinglabs/index.html)')
                        }
                    }
                }
            }
        }

        // ═════════════════════════════════════════════════
        // STAGE 5: DEPLOY STAGE + SANITY
        // ═════════════════════════════════════════════════
        stage('Deploy to STAGE') {
            steps {
                echo "========================================="
                echo "  Deploying to STAGE..."
                echo "========================================="
                echo "STAGE deployment complete ✅"
            }
        }

        stage('STAGE - Sanity Tests') {
            steps {
                echo "========================================="
                echo "  Running SANITY @smoke on STAGE"
                echo "========================================="
                dir('qa-tests') {
                    script {
                        if (isUnix()) {
                            sh 'rm -rf allure-results reports reporting-labs'
                        } else {
                            bat '''
                                if exist allure-results (rmdir /s /q allure-results || exit /b 1)
                                if exist reports (rmdir /s /q reports || exit /b 1)
                                if exist reporting-labs (rmdir /s /q reporting-labs || exit /b 1)
                            '''
                        }
                    }
                    withCredentials([
                        usernamePassword(credentialsId: 'stage-credentials',
                            usernameVariable: 'USERNAME', passwordVariable: 'PASSWORD'),
                        string(credentialsId: 'api-token', variable: 'API_TOKEN'),
                        string(credentialsId: 'oauth-client-id', variable: 'OAUTH_CLIENT_ID'),
                        string(credentialsId: 'oauth-client-secret', variable: 'OAUTH_CLIENT_SECRET'),
                        string(credentialsId: 'stage-base-url', variable: 'BASE_URL'),
                        string(credentialsId: 'api-base-url', variable: 'API_BASE_URL')
                    ]) {
                        withEnv(['ENV=stage', 'GRANT_TYPE=client_credentials']) {
                            script {
                                if (isUnix()) {
                                    sh 'npx playwright test --project=chromium --grep @smoke'
                                } else {
                                    bat 'call npx playwright test --project=chromium --grep @smoke'
                                }
                            }
                        }
                    }
                }
            }
            post {
                always {
                    script {
                        dir('reports-stage') {
                            deleteDir()
                        }
                        if (isUnix()) { sh 'mkdir -p reports-stage' } else { bat 'if not exist reports-stage mkdir reports-stage' }
                        def htmlReady = false
                        def allureReady = false
                        def reportinglabsReady = false
                        if (fileExists('qa-tests/reports/html-report/index.html')) {
                            echo 'Collecting Playwright HTML report from qa-tests/reports/html-report'
                            if (isUnix()) {
                                htmlReady = sh(script: 'mkdir -p reports-stage/html && cp -R qa-tests/reports/html-report/. reports-stage/html/', returnStatus: true) == 0
                            } else {
                                htmlReady = bat(script: 'xcopy qa-tests\\reports\\html-report reports-stage\\html /E /I /Y /Q', returnStatus: true) == 0
                            }
                        } else {
                            echo 'WARNING: qa-tests/reports/html-report/index.html was not generated.'
                        }
                        if (fileExists('qa-tests/reporting-labs/index.html')) {
                            echo 'Collecting ReportingLabs report from qa-tests/reporting-labs'
                            if (isUnix()) {
                                reportinglabsReady = sh(script: 'mkdir -p reports-stage/reportinglabs && cp -R qa-tests/reporting-labs/. reports-stage/reportinglabs/', returnStatus: true) == 0
                            } else {
                                reportinglabsReady = bat(script: 'xcopy qa-tests\\reporting-labs reports-stage\\reportinglabs /E /I /Y /Q', returnStatus: true) == 0
                            }
                        } else {
                            echo 'WARNING: qa-tests/reporting-labs/index.html was not generated.'
                        }
                        if (fileExists('qa-tests/allure-results')) {
                            echo 'Checking Allure raw test results and CLI'
                            def rawResultsReady = false
                            if (isUnix()) {
                                rawResultsReady = sh(script: 'node -e "const fs=require(\'fs\'); const n=fs.readdirSync(\'qa-tests/allure-results\').filter(x=>x.endsWith(\'-result.json\')).length; console.log(\'Allure raw result files: \'+n); process.exit(n?0:1)"', returnStatus: true) == 0
                            } else {
                                rawResultsReady = bat(script: 'node -e "const fs=require(\'fs\'); const n=fs.readdirSync(\'qa-tests/allure-results\').filter(x=>x.endsWith(\'-result.json\')).length; console.log(\'Allure raw result files: \'+n); process.exit(n?0:1)"', returnStatus: true) == 0
                            }
                            if (rawResultsReady) {
                                echo 'Generating Allure report from qa-tests/allure-results'
                                if (isUnix()) {
                                    allureReady = sh(script: 'java -version && allure --version && allure generate qa-tests/allure-results --clean -o reports-stage/allure', returnStatus: true) == 0
                                } else {
                                    allureReady = bat(script: 'java -version && call allure --version && call allure generate qa-tests\\allure-results --clean -o reports-stage\\allure', returnStatus: true) == 0
                                }
                                if (!allureReady) {
                                    echo 'WARNING: Allure CLI generation failed; inspect the command output immediately above.'
                                }
                            } else {
                                echo 'WARNING: No Allure *-result.json files found. Check the allure-playwright reporter configuration and test execution.'
                            }
                        } else {
                            echo 'WARNING: qa-tests/allure-results was not generated. Check allure-playwright in the active Playwright configuration.'
                        }

                        if (htmlReady && fileExists('reports-stage/html/index.html')) {
                            publishHTML(target: [
                                reportName: 'STAGE Sanity - PW HTML Report',
                                reportDir: 'reports-stage/html',
                                reportFiles: 'index.html',
                                keepAll: true,
                                alwaysLinkToLastBuild: true,
                                allowMissing: false
                            ])
                        } else {
                            unstable('Missing or incomplete report: STAGE Sanity - PW HTML Report (reports-stage/html/index.html)')
                        }
                        if (allureReady && fileExists('reports-stage/allure/index.html')) {
                            publishHTML(target: [
                                reportName: 'STAGE Sanity - Allure Report',
                                reportDir: 'reports-stage/allure',
                                reportFiles: 'index.html',
                                keepAll: true,
                                alwaysLinkToLastBuild: true,
                                allowMissing: false
                            ])
                        } else {
                            unstable('Missing or incomplete report: STAGE Sanity - Allure Report (reports-stage/allure/index.html)')
                        }
                        if (reportinglabsReady && fileExists('reports-stage/reportinglabs/index.html')) {
                            publishHTML(target: [
                                reportName: 'STAGE Sanity - ReportingLabs Report',
                                reportDir: 'reports-stage/reportinglabs',
                                reportFiles: 'index.html',
                                keepAll: true,
                                alwaysLinkToLastBuild: true,
                                allowMissing: false
                            ])
                        } else {
                            unstable('Missing or incomplete report: STAGE Sanity - ReportingLabs Report (reports-stage/reportinglabs/index.html)')
                        }
                    }
                }
            }
        }

        // ═════════════════════════════════════════════════
        // STAGE 6: DEPLOY PROD + SMOKE (with approval)
        // ═════════════════════════════════════════════════
        stage('Approval for PROD') {
            steps {
                input message: 'Deploy to PROD?',
                    ok: 'Yes, Deploy!',
                    submitter: 'admin,naveen'
            }
        }

        stage('Deploy to PROD') {
            steps {
                echo "========================================="
                echo "  Deploying to PROD..."
                echo "========================================="
                echo "PROD deployment complete ✅"
            }
        }

        stage('PROD - Smoke Tests') {
            steps {
                echo "========================================="
                echo "  Running SMOKE @smoke on PROD"
                echo "========================================="
                dir('qa-tests') {
                    script {
                        if (isUnix()) {
                            sh 'rm -rf allure-results reports reporting-labs'
                        } else {
                            bat '''
                                if exist allure-results (rmdir /s /q allure-results || exit /b 1)
                                if exist reports (rmdir /s /q reports || exit /b 1)
                                if exist reporting-labs (rmdir /s /q reporting-labs || exit /b 1)
                            '''
                        }
                    }
                    withCredentials([
                        usernamePassword(credentialsId: 'prod-credentials',
                            usernameVariable: 'USERNAME', passwordVariable: 'PASSWORD'),
                        string(credentialsId: 'api-token', variable: 'API_TOKEN'),
                        string(credentialsId: 'oauth-client-id', variable: 'OAUTH_CLIENT_ID'),
                        string(credentialsId: 'oauth-client-secret', variable: 'OAUTH_CLIENT_SECRET'),
                        string(credentialsId: 'prod-base-url', variable: 'BASE_URL'),
                        string(credentialsId: 'api-base-url', variable: 'API_BASE_URL')
                    ]) {
                        withEnv(['ENV=prod', 'GRANT_TYPE=client_credentials']) {
                            script {
                                if (isUnix()) {
                                    sh 'npx playwright test --project=chromium --grep @smoke'
                                } else {
                                    bat 'call npx playwright test --project=chromium --grep @smoke'
                                }
                            }
                        }
                    }
                }
            }
            post {
                always {
                    script {
                        dir('reports-prod') {
                            deleteDir()
                        }
                        if (isUnix()) { sh 'mkdir -p reports-prod' } else { bat 'if not exist reports-prod mkdir reports-prod' }
                        def htmlReady = false
                        def allureReady = false
                        def reportinglabsReady = false
                        if (fileExists('qa-tests/reports/html-report/index.html')) {
                            echo 'Collecting Playwright HTML report from qa-tests/reports/html-report'
                            if (isUnix()) {
                                htmlReady = sh(script: 'mkdir -p reports-prod/html && cp -R qa-tests/reports/html-report/. reports-prod/html/', returnStatus: true) == 0
                            } else {
                                htmlReady = bat(script: 'xcopy qa-tests\\reports\\html-report reports-prod\\html /E /I /Y /Q', returnStatus: true) == 0
                            }
                        } else {
                            echo 'WARNING: qa-tests/reports/html-report/index.html was not generated.'
                        }
                        if (fileExists('qa-tests/reporting-labs/index.html')) {
                            echo 'Collecting ReportingLabs report from qa-tests/reporting-labs'
                            if (isUnix()) {
                                reportinglabsReady = sh(script: 'mkdir -p reports-prod/reportinglabs && cp -R qa-tests/reporting-labs/. reports-prod/reportinglabs/', returnStatus: true) == 0
                            } else {
                                reportinglabsReady = bat(script: 'xcopy qa-tests\\reporting-labs reports-prod\\reportinglabs /E /I /Y /Q', returnStatus: true) == 0
                            }
                        } else {
                            echo 'WARNING: qa-tests/reporting-labs/index.html was not generated.'
                        }
                        if (fileExists('qa-tests/allure-results')) {
                            echo 'Checking Allure raw test results and CLI'
                            def rawResultsReady = false
                            if (isUnix()) {
                                rawResultsReady = sh(script: 'node -e "const fs=require(\'fs\'); const n=fs.readdirSync(\'qa-tests/allure-results\').filter(x=>x.endsWith(\'-result.json\')).length; console.log(\'Allure raw result files: \'+n); process.exit(n?0:1)"', returnStatus: true) == 0
                            } else {
                                rawResultsReady = bat(script: 'node -e "const fs=require(\'fs\'); const n=fs.readdirSync(\'qa-tests/allure-results\').filter(x=>x.endsWith(\'-result.json\')).length; console.log(\'Allure raw result files: \'+n); process.exit(n?0:1)"', returnStatus: true) == 0
                            }
                            if (rawResultsReady) {
                                echo 'Generating Allure report from qa-tests/allure-results'
                                if (isUnix()) {
                                    allureReady = sh(script: 'java -version && allure --version && allure generate qa-tests/allure-results --clean -o reports-prod/allure', returnStatus: true) == 0
                                } else {
                                    allureReady = bat(script: 'java -version && call allure --version && call allure generate qa-tests\\allure-results --clean -o reports-prod\\allure', returnStatus: true) == 0
                                }
                                if (!allureReady) {
                                    echo 'WARNING: Allure CLI generation failed; inspect the command output immediately above.'
                                }
                            } else {
                                echo 'WARNING: No Allure *-result.json files found. Check the allure-playwright reporter configuration and test execution.'
                            }
                        } else {
                            echo 'WARNING: qa-tests/allure-results was not generated. Check allure-playwright in the active Playwright configuration.'
                        }

                        if (htmlReady && fileExists('reports-prod/html/index.html')) {
                            publishHTML(target: [
                                reportName: 'PROD Smoke - PW HTML Report',
                                reportDir: 'reports-prod/html',
                                reportFiles: 'index.html',
                                keepAll: true,
                                alwaysLinkToLastBuild: true,
                                allowMissing: false
                            ])
                        } else {
                            unstable('Missing or incomplete report: PROD Smoke - PW HTML Report (reports-prod/html/index.html)')
                        }
                        if (allureReady && fileExists('reports-prod/allure/index.html')) {
                            publishHTML(target: [
                                reportName: 'PROD Smoke - Allure Report',
                                reportDir: 'reports-prod/allure',
                                reportFiles: 'index.html',
                                keepAll: true,
                                alwaysLinkToLastBuild: true,
                                allowMissing: false
                            ])
                        } else {
                            unstable('Missing or incomplete report: PROD Smoke - Allure Report (reports-prod/allure/index.html)')
                        }
                        if (reportinglabsReady && fileExists('reports-prod/reportinglabs/index.html')) {
                            publishHTML(target: [
                                reportName: 'PROD Smoke - ReportingLabs Report',
                                reportDir: 'reports-prod/reportinglabs',
                                reportFiles: 'index.html',
                                keepAll: true,
                                alwaysLinkToLastBuild: true,
                                allowMissing: false
                            ])
                        } else {
                            unstable('Missing or incomplete report: PROD Smoke - ReportingLabs Report (reports-prod/reportinglabs/index.html)')
                        }
                    }
                }
            }
        }
    }

    // ═════════════════════════════════════════════════════
    // POST — EMAIL + SLACK NOTIFICATIONS
    // ═════════════════════════════════════════════════════
    post {
        always {
            script {
                def buildStatus = currentBuild.currentResult
                def statusEmoji = buildStatus == 'SUCCESS' ? '✅' : '❌'
                def statusColor = buildStatus == 'SUCCESS' ? 'good' : 'danger'

                // Slack Notification (failure must not stop email)
                try {
                    slackSend(
                    channel: env.SLACK_CHANNEL,
                    color: statusColor,
                    message: """
🎭 *Playwright CI/CD Pipeline Report*

*Overall: ${statusEmoji} ${buildStatus}*
*Environment:* `${params.ENVIRONMENT}`
*Branch:* `${env.BRANCH_NAME ?: 'master'}`
*Build:* #${env.BUILD_NUMBER}
*Duration:* ${currentBuild.durationString.replace(' and counting', '')}

📊 <${env.BUILD_URL}|View Reports in Jenkins>
🔍 <${env.BUILD_URL}console|View Console Logs>
                    """
                    )
                } catch (Exception ex) {
                    echo "WARNING: Slack notification failed: ${ex.message}"
                }

                // Email Notification
                echo "Attempting email notification to: ${env.EMAIL_RECIPIENTS}"
                try {
                    emailext(
                    to: env.EMAIL_RECIPIENTS,
                    subject: "🎭 CI/CD Pipeline — ${statusEmoji} ${buildStatus} — Build #${env.BUILD_NUMBER}",
                    mimeType: 'text/html',
                    body: """
                        <html>
                        <body style="font-family: Arial, sans-serif; margin: 0; padding: 20px; background: #f5f5f5;">
                            <div style="max-width: 700px; margin: 0 auto; background: white; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); overflow: hidden;">
                                <div style="background: linear-gradient(135deg, #1a1a2e, #16213e); color: white; padding: 30px; text-align: center;">
                                    <h1 style="margin: 0; font-size: 24px;">🎭 Playwright CI/CD Dashboard</h1>
                                    <p style="margin: 8px 0 0; opacity: 0.8;">Master Pipeline Report</p>
                                    <span style="display: inline-block; padding: 6px 16px; border-radius: 20px; font-weight: bold; font-size: 14px; margin-top: 12px; background: ${buildStatus == 'SUCCESS' ? '#28a745' : '#dc3545'}; color: white;">
                                        ${statusEmoji} ${buildStatus}
                                    </span>
                                </div>
                                <div style="padding: 24px;">
                                    <table style="width: 100%; border-collapse: collapse;">
                                        <tr><td style="padding: 10px; color: #666;">Environment</td><td style="padding: 10px; font-weight: bold;">${params.ENVIRONMENT}</td></tr>
                                        <tr><td style="padding: 10px; color: #666;">Build</td><td style="padding: 10px; font-weight: bold;">#${env.BUILD_NUMBER}</td></tr>
                                        <tr><td style="padding: 10px; color: #666;">Duration</td><td style="padding: 10px; font-weight: bold;">${currentBuild.durationString.replace(' and counting', '')}</td></tr>
                                        <tr><td style="padding: 10px; color: #666;">Triggered by</td><td style="padding: 10px; font-weight: bold;">${currentBuild.getBuildCauses()[0]?.shortDescription ?: 'Manual'}</td></tr>
                                    </table>
                                </div>
                                <div style="background: #f8f9fa; padding: 20px 24px; border-top: 1px solid #eee;">
                                    <h3 style="margin: 0 0 12px;">📊 Reports (12 reports per build)</h3>
                                    <p style="color: #666; font-size: 13px; margin: 0 0 12px;">Each stage publishes 3 reports: PW HTML + Allure + ReportingLabs</p>
                                    <p style="color: #666; font-size: 13px; margin: 0 0 12px;">Click below to open Jenkins build page → Reports in sidebar</p>
                                    <a href="${env.BUILD_URL}" style="display: inline-block; padding: 10px 20px; background: #1a1a2e; color: white; text-decoration: none; border-radius: 6px; margin: 4px;">📁 Open Jenkins Build</a>
                                    <a href="${env.BUILD_URL}console" style="display: inline-block; padding: 10px 20px; background: #6c757d; color: white; text-decoration: none; border-radius: 6px; margin: 4px;">🔍 Console Logs</a>
                                </div>
                                <div style="text-align: center; padding: 16px; color: #999; font-size: 12px; border-top: 1px solid #eee;">
                                    Naveen Automation Labs | Playwright Framework
                                </div>
                            </div>
                        </body>
                        </html>
                    """
                    )
                    echo 'Email notification step completed; check SMTP logs and recipient inboxes for delivery.'
                } catch (Exception ex) {
                    echo "WARNING: Email notification failed: ${ex.message}"
                }
            }
        }
        success {
            echo '═══════════════════════════════════════════'
            echo '  PIPELINE: ✅ SUCCESS'
            echo '═══════════════════════════════════════════'
        }
        failure {
            echo '═══════════════════════════════════════════'
            echo '  PIPELINE: ❌ FAILED'
            echo '═══════════════════════════════════════════'
        }
    }
}