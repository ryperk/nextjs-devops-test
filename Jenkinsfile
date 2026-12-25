pipeline {
    agent any

    environment {
        IMAGE_NAME = "nextjs-devops-test"
        APP_NAME = "nextjs-devops-test"
    }

    stages {
        
        // stage('Install Dependencies and Run Tests') {
        //     steps {
        //         sh 'npm ci'
        //         sh 'npm run lint'
        //     }
        // }

        stage('Resolve Image Tag') {
            steps {
                script {
                    def sha = sh(script: 'git rev-parse --short HEAD 2>/dev/null || true', returnStdout: true).trim()
                    env.IMAGE_TAG = sha ?: "build-${env.BUILD_NUMBER}"
                    echo "Using image tag: ${env.IMAGE_TAG}"
                }
            }
        }

        stage('Install Dependencies') {
            steps {
                sh 'npm ci'
            }
        }

        stage('Quality & Tests') {
            failFast true
            parallel {
                stage('Lint') {
                    steps {
                        sh 'npm run lint'
                    }
                }
                // stage('Test & Coverage') {
                //     steps {
                //         sh 'npm test -- --coverage'
                //     }
                //     post {
                //         always {
                //             // Publishes JUnit test results if generated (e.g., jest-junit or Playwright JUnit reporter)
                //             junit allowEmptyResults: true, testResults: '**/junit.xml, **/test-results/*.xml'
                //         }
                //     }
                // }
            }
        }

        stage('Verify Next.js Build') {
            steps {
                sh 'npm run build'
            }
        }

        stage('Build Docker Image X') {
            steps {
                sh "docker build -t ${IMAGE_NAME}:${env.IMAGE_TAG} ."
            }
        }

        stage('Load into Minikube') {
            steps {
                sh "minikube image load ${IMAGE_NAME}:${env.IMAGE_TAG}"
            }
        }

        stage('Deploy to Kubernetes') {
            steps {
                sh "kubectl set image deployment/${APP_NAME} ${APP_NAME}=${IMAGE_NAME}:${env.IMAGE_TAG}"
                sh "kubectl rollout status deployment/${APP_NAME}"
            }
        }
    }
}
