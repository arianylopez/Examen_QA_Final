# Pasos en espanol; palabras clave Gherkin como en clases (compatibles con Allure).
@inciso1 @login
Feature: Inciso 1 - Acceso a Tienda QA
  Como cliente quiero ingresar con credenciales válidas para acceder al catálogo.

  Scenario: Iniciar sesión con el usuario cnueva
    Given que la tienda está en la pantalla de ingreso con datos iniciales
    When ingreso con el usuario "cnueva" y la contraseña "Tienda123!"
    Then debo acceder al catálogo de productos
