pipeline {
    agent any

    parameters {
        string(
            name: 'GIT_TAG',
            defaultValue: '',
            description: 'REQUIRED: Specify the Git tag to build and deploy.'
        )
    }

    environment {
        IMAGE_NAME = "nextjs-devops-test"
        IMAGE_TAG = "${GIT_TAG}"
        APP_NAME = "nextjs-devops-test"

    }

    stages {
        
        // stage('Install Dependencies and Run Tests') {
        //     steps {
        //         sh 'npm ci'
        //         sh 'npm run lint'
        //     }
        // }

        stage('validate Git Tag') {
            steps {
                script {
                    if (!params.GIT_TAG?.trim()) {
                        error "GIT_TAG parameter is required."
                    }
                }
            }
        }

        stage('Checkout Tag'){
            steps {
                script {
                    def cleanTag = params.GIT_TAG.trim()
                    checkout([
                        $class: 'GitSCM',
                        branches: [[name: "refs/tags/${cleanTag}"]],
                        doGenerateSubmoduleConfigurations: false,
                        extensions: [],
                        userRemoteConfigs: [[
                            url: 'https://github.com',
                            refspec: '+refs/tags/*:refs/remotes/origin/tags/${cleanTag}'
                        ]]
                    ])
                    env.IMAGE_TAG = cleanTag
                }
            }
        }

        // stage('Build Docker Image') {
        //     steps {
        //         sh "docker build -t ${IMAGE_NAME}:${IMAGE_TAG} ."
        //     }
        // }
        // stage('Load into Minikube') {
        //     steps {
        //         sh "minikube image load ${IMAGE_NAME}:${IMAGE_TAG}"
        //     }
        // }
        // stage('Deploy to Minikube') {
        //     steps {
        //         sh "kubectl apply -f deployment.yaml"
        //         sh "kubectl set image deployment/nextjs-devops-test nextjs-devops-test=${IMAGE_NAME}:${IMAGE_TAG}"
        //         sh "kubectl rollout status deployment/nextjs-devops-test"
        //     }
        // }

        stage('Verify Next.js Build') {
            steps {
                sh 'npm run build'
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

        stage('Deploy to Kubernetes') {
            steps {
                sh "kubectl set image deployment/${APP_NAME} ${APP_NAME}=${IMAGE_NAME}:${IMAGE_TAG}"
                sh "kubectl rollout status deployment/${APP_NAME}"
            }
        }
    }
}
