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

        stage('Validate & Resolve Tag') {
            steps {
                script {
                    // 1. Check manual parameter first
                    def resolvedTag = params.GIT_TAG?.trim()

                    // 2. Fallback to automatic Multibranch tag trigger (TAG_NAME)
                    if (!resolvedTag && env.TAG_NAME) {
                        resolvedTag = env.TAG_NAME.trim()
                    }

                    // 3. Fallback to standard Pipeline webhook ref (refs/tags/v1.0.0)
                    if (!resolvedTag && env.GIT_BRANCH?.startsWith('refs/tags/')) {
                        resolvedTag = env.GIT_BRANCH.replaceFirst('refs/tags/', '').trim()
                    }

                    if (!resolvedTag) {
                        error("BUILD BLOCKED: Trunk-Based Development policy requires a Git tag (via GIT_TAG parameter or tag push).")
                    }

                    env.IMAGE_TAG = resolvedTag
                    echo "Resolved Git Tag: ${env.IMAGE_TAG}"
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
                            url: 'https://github.com/ryperk/nextjs-devops-test.git',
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
                stage('Test & Coverage') {
                    steps {
                        sh 'npm test -- --coverage'
                    }
                    post {
                        always {
                            // Publishes JUnit test results if generated (e.g., jest-junit or Playwright JUnit reporter)
                            junit allowEmptyResults: true, testResults: '**/junit.xml, **/test-results/*.xml'
                        }
                    }
                }
            }
        }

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
