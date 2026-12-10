pipeline {
    agent any
    options {
        skipDefaultCheckout(true)
        disableConcurrentBuilds()
        timestamps()
        timeout(time: 30, unit: 'MINUTES')
    }
    parameters {
        choice(name: 'INCISO', choices: ['1', '2', '3', 'Todos'], description: 'Ejecutar y revisar inciso por inciso. Primera ejecucion: inciso 1.')
        string(name: 'APP_ID', defaultValue: 'bs://9bbf7b2f7ec113533a828bf308564f339252a13e', description: 'APK de Tienda QA ya subida a BrowserStack. Actualizar si se vuelve a subir la APK.')
        string(name: 'BROWSERSTACK_CREDENTIALS_ID', defaultValue: 'browserstack', description: 'Credencial Jenkins de tipo Username with password: usuario y Access Key.')
        string(name: 'DEVICE', defaultValue: 'Google Pixel 9', description: 'Dispositivo disponible en App Automate.')
        string(name: 'ANDROID_VERSION', defaultValue: '17.0', description: 'Android 15 o superior.')
        string(name: 'PRODUCTO', defaultValue: 'PR003', description: 'Codigo de producto. Debe tener stock y cumplir el minimo de compra.')
        string(name: 'CANTIDAD', defaultValue: '1', description: 'Unidades del producto, entre 1 y 5.')
        string(name: 'DIAS_ENTREGA', defaultValue: '', description: 'Dejar vacio para respetar 5 dias activos del inciso 2 y 3 del inciso 3.')
        string(name: 'ZONA', defaultValue: 'Villa Aurora', description: 'Zona de entrega.')
        choice(name: 'FRANJA', choices: ['Mañana', 'Tarde'], description: 'Franja de entrega.')
    }
    stages {
        stage('Descargar de GitHub') {
            steps { checkout scm }
        }
        stage('Preparar proyecto') {
            steps {
                    bat 'node --version'
                    bat 'npm ci --no-audit --no-fund'
                    bat 'npm run check'
                    bat 'npm run clean:allure'
            }
        }
        stage('Ejecutar Tienda QA en BrowserStack') {
            steps {
                    script {
                        def tags = params.INCISO == 'Todos' ? '@inciso1 or @inciso2 or @inciso3' : "@inciso${params.INCISO}"
                        withCredentials([usernamePassword(
                            credentialsId: params.BROWSERSTACK_CREDENTIALS_ID,
                            usernameVariable: 'BROWSERSTACK_USER',
                            passwordVariable: 'BROWSERSTACK_KEY'
                        )]) {
                            withEnv([
                                "MOBILE_TAGS=${tags}",
                                "BROWSERSTACK_DEVICE=${params.DEVICE}",
                                "BROWSERSTACK_OS_VERSION=${params.ANDROID_VERSION}",
                                "BROWSERSTACK_BUILD_NAME=${env.JOB_NAME} #${env.BUILD_NUMBER} - inciso ${params.INCISO}",
                                "BROWSERSTACK_APP=${params.APP_ID}",
                                "PRODUCTO=${params.PRODUCTO}",
                                "CANTIDAD=${params.CANTIDAD}",
                                "DIAS_ENTREGA=${params.DIAS_ENTREGA}",
                                "ZONA=${params.ZONA}",
                                "FRANJA=${params.FRANJA}",
                                'RESET_DATOS=true'
                            ]) {
                                bat '@echo off\nnpm run check:browserstack'
                                bat '@echo off\nnpm run test:browserstack'
                                bat '@echo off\nnpm run check:evidencias'
                            }
                        }
                    }
            }
        }
    }
    post {
        always {
                archiveArtifacts artifacts: 'allure-results/**, reports/**', allowEmptyArchive: true
                script {
                    if (fileExists('allure-results')) {
                        allure([
                            includeProperties: false,
                            jdk: '',
                            results: [[path: 'allure-results']],
                            reportBuildPolicy: 'ALWAYS'
                        ])
                    }
                }
        }
    }
}
