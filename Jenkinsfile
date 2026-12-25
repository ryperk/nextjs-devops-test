pipeline {
    agent any

    parameters {
        string(
            name: 'GIT_TAG',
            defaultValue: '',
            description: 'OPTIONAL: Git tag to build and deploy. Leave empty to build the current branch/commit.'
        )
    }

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

                    if (resolvedTag) {
                        env.GIT_TAG_RESOLVED = resolvedTag
                        env.IMAGE_TAG = resolvedTag
                        echo "Resolved Git Tag: ${env.IMAGE_TAG}"
                    } else {
                        // 4. No tag: build the checked-out commit, tag image with short SHA
                        def sha = sh(script: 'git rev-parse --short HEAD 2>/dev/null || true', returnStdout: true).trim()
                        env.IMAGE_TAG = sha ?: "build-${env.BUILD_NUMBER}"
                        echo "No Git tag provided. Using image tag: ${env.IMAGE_TAG}"
                    }
                }
            }
        }

        stage('Checkout Tag') {
            when {
                expression { env.GIT_TAG_RESOLVED }
            }
            steps {
                checkout([
                    $class: 'GitSCM',
                    branches: [[name: "refs/tags/${env.IMAGE_TAG}"]],
                    doGenerateSubmoduleConfigurations: false,
                    extensions: [],
                    userRemoteConfigs: [[
                        url: 'https://github.com/ryperk/nextjs-devops-test.git',
                        refspec: "+refs/tags/${env.IMAGE_TAG}:refs/remotes/origin/tags/${env.IMAGE_TAG}"
                    ]]
                ])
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
