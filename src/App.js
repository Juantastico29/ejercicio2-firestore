import React, { Component } from "react";
import FormularioFirestore from "./components/FormularioFirestore";
import "./App.css";

class App extends Component {
  render() {
    return (
      <div className="App">
        <header className="app-header">
          <h1>Examen Programación de Componentes - Ejercicio 2</h1>
          <p>Formulario React, Validaciones y Firebase Firestore Database</p>
        </header>
        <main>
          <FormularioFirestore />
        </main>
      </div>
    );
  }
}

export default App;