# Pasos en espanol; palabras clave Gherkin como en clases (compatibles con Allure).
@inciso1 @login
Feature: Inciso 1 - Acceso a Tienda QA
  Como cliente quiero ingresar con credenciales válidas para acceder al catálogo.

  Scenario Outline: Iniciar sesión con el usuario <usuario>
    Given que la tienda está en la pantalla de ingreso con datos iniciales
    When ingreso con el usuario "<usuario>" y la contraseña "<clave>"
    Then debo acceder al catálogo de productos

    Examples:
      | usuario | clave      |
      | cnueva  | Tienda123! |
