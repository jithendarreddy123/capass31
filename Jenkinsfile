pipeline {
  agent any

  environment {
    COMPOSE_PROJECT_NAME = 'react-crud-demo'
  }

  options {
    timestamps()
  }

  stages {
    stage('Checkout') {
      steps {
        checkout scm
      }
    }

    stage('Install') {
      steps {
        script {
          runCommand('npm --prefix client install')
          runCommand('npm --prefix server install')
        }
      }
    }

    stage('Lint') {
      steps {
        script {
          runCommand('npm --prefix client run lint')
          runCommand('npm --prefix server run lint')
        }
      }
    }

    stage('Test') {
      steps {
        script {
          runCommand('npm --prefix server test')
        }
      }
    }

    stage('Build Images') {
      steps {
        script {
          runCommand('docker compose build')
        }
      }
    }

    stage('Smoke Test') {
      steps {
        script {
          runCommand('docker compose up -d')
          if (isUnix()) {
            sh 'curl --retry 30 --retry-delay 2 --retry-all-errors http://localhost:5000/api/health'
          } else {
            bat 'powershell -ExecutionPolicy Bypass -File scripts/smoke-test.ps1'
          }
        }
      }
      post {
        always {
          script {
            runCommand('docker compose down')
          }
        }
      }
    }
  }
}

void runCommand(String command) {
  if (isUnix()) {
    sh command
  } else {
    bat command.replace('npm ', 'npm.cmd ')
  }
}
