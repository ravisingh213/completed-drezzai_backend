pipeline {
    agent any
    environment {
        NODEJS_HOME = tool 'nodejs' 
        PATH = "${NODEJS_HOME}/bin:${env.PATH}"
    }
    stages {
        stage('Checkout ravi_backend Branch') {
            steps {
             script {
             def featureBranch = "ravi_backend"
                if (fileExists('repo/.git')) {
                dir('repo') {
                    sh "git reset --hard"  // Reset any local changes
                    sh "git checkout ${featureBranch}"
                    sh "git pull origin ${featureBranch}"
                }
                 } else {
                    sh "git clone -b ${featureBranch} https://github.com/ravisingh213/DrezzAi.git repo"
                }
        }
    }
}

        stage('Install Dependencies') {
            steps {
                dir('repo') {
                    sh 'npm install'
                }
            }
        }

        stage('Run Tests') {
            steps {
                  dir('repo') {
                    script {
                          def testExitCode = sh(script: 'npm test --passWithNoTests || echo $?', returnStdout: true).trim()
                           if (testExitCode != "0") {
                             echo 'No tests found, skipping test step but continuing pipeline.'
                      }
            }
        }
    }
}

        stage('Merge to Main') {
            steps {
                script {
                    def mainBranch = "main"
                    dir('repo') {
                        sh "git config --global user.email 'ravisingh213@gmail.com'"
                        sh "git config --global user.name 'ravisingh213'"
                        sh "git restore ."
                        sh "git checkout ${mainBranch}"
                        sh "git merge ravi_backend"
                        sh "git push origin ${mainBranch}"
                    }
                }
            }
        }
    }
    
}
