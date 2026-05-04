pipeline {
    agent any

    environment {
        COMPOSE_PROJECT_NAME = 'ass31'
        FRONTEND_PORT = '8081'
        API_PORT = '5050'
        DB_PORT = '55432'
    }

    stages {
        stage('Clone repo') {
            steps {
                git branch: 'main', url: 'https://github.com/jithendarreddy123/capass31.git'
            }
        }

        stage('Build docker images') {
            steps {
                bat 'docker compose build'
            }
        }

        stage('Run containers') {
            steps {
                bat 'docker rm -f ass31-db-1 ass31-api-1 ass31-frontend-1 || exit 0'
                bat 'docker compose up -d --build'
            }
        }
    }
}
