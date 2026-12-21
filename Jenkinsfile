pipeline {
    agent any

    environment {
        IMAGE_NAME = "nextjs-devops-test"
        IMAGE_TAG  = "v${BUILD_NUMBER}"
    }

    stages {

        stage('Install Dependencies and Run Tests') {
            steps {
                sh 'npm ci'
                sh 'npm run lint'
            }
        }

        stage('Build Docker Image') {
            steps {
                sh "docker build -t ${IMAGE_NAME}:${IMAGE_TAG} ."
            }
        }
        stage('Load into Minikube') {
            steps {
                sh "minikube image load ${IMAGE_NAME}:${IMAGE_TAG}"
            }
        }
        stage('Deploy to Minikube') {
            steps {
                sh "kubectl apply -f deployment.yaml"
                sh "kubectl set image deployment/nextjs-devops-test nextjs-devops-test=${IMAGE_NAME}:${IMAGE_TAG}"
                sh "kubectl rollout status deployment/nextjs-devops-test"
            }
        }
    }
}
