import React, { Component } from "react";
import SimpleReactValidator from "simple-react-validator";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase/config";

class FormularioFirestore extends Component {
  constructor(props) {
    super(props);

    this.state = {
      nombre: "",
      correo: "",
      telefono: "",
      comentario: "",
      enviando: false,
      mensajeExito: "",
      mensajeError: ""
    };

    // Instancia de simple-react-validator con mensajes personalizados en español
    this.validator = new SimpleReactValidator({
      autoForceUpdate: this,
      messages: {
        required: "Este campo es obligatorio.",
        email: "Debes ingresar un correo electrónico válido.",
        min: "Debe tener al menos :min caracteres.",
        numeric: "Este campo solo debe contener números."
      }
    });
  }

  // Actualiza el estado de cada input al escribir
  handleChange = (e) => {
    const { name, value } = e.target;
    this.setState({
      [name]: value,
      mensajeExito: "",
      mensajeError: ""
    });
  };

  // Valida los campos y envía los datos a Firestore Database
  handleSubmit = async (e) => {
    e.preventDefault();

    if (!this.validator.allValid()) {
      this.validator.showMessages();
      this.forceUpdate();
      return;
    }

    this.setState({ enviando: true, mensajeExito: "", mensajeError: "" });

    let temporizadorEspera;

    try {
      const promesaGuardado = addDoc(collection(db, "registros_formulario"), {
        nombre: this.state.nombre.trim(),
        correo: this.state.correo.trim(),
        telefono: this.state.telefono.trim(),
        comentario: this.state.comentario.trim(),
        fechaRegistro: serverTimestamp()
      });

      // Evita que el botón quede en "Guardando..." si Firebase no responde
      promesaGuardado.catch(() => {});
      const tiempoEspera = new Promise((_, rechazar) => {
        temporizadorEspera = setTimeout(
          () => rechazar(new Error("Tiempo de espera agotado")),
          15000
        );
      });

      await Promise.race([promesaGuardado, tiempoEspera]);
      clearTimeout(temporizadorEspera);

      this.validator.hideMessages();
      this.setState({
        nombre: "",
        correo: "",
        telefono: "",
        comentario: "",
        enviando: false,
        mensajeExito: "Registro validado y guardado correctamente en Firestore Database."
      });
    } catch (error) {
      clearTimeout(temporizadorEspera);
      console.error("Error al guardar en Firestore:", error);
      this.setState({
        enviando: false,
        mensajeError: "No se pudo guardar en Firestore. Revisa tu configuración y reglas de Firebase."
      });
    }
  };

  render() {
    const {
      nombre,
      correo,
      telefono,
      comentario,
      enviando,
      mensajeExito,
      mensajeError
    } = this.state;

    return (
      <div className="formulario-contenedor">
        <h2>Formulario de Registro</h2>
        <p className="formulario-subtitulo">
          Validación con simple-react-validator y almacenamiento en Firebase Firestore.
        </p>

        {mensajeExito && (
          <div className="alerta-exito" role="alert">
            {mensajeExito}
          </div>
        )}

        {mensajeError && (
          <div className="alerta-error" role="alert">
            {mensajeError}
          </div>
        )}

        <form onSubmit={this.handleSubmit} noValidate>
          <div className="campo-grupo">
            <label htmlFor="nombre">Nombre completo</label>
            <input
              id="nombre"
              type="text"
              name="nombre"
              value={nombre}
              onChange={this.handleChange}
              onBlur={() => this.validator.showMessageFor("nombre")}
              placeholder="Ej: María González"
            />
            <span className="mensaje-validacion">
              {this.validator.message("nombre", nombre, "required|min:3")}
            </span>
          </div>

          <div className="campo-grupo">
            <label htmlFor="correo">Correo electrónico</label>
            <input
              id="correo"
              type="email"
              name="correo"
              value={correo}
              onChange={this.handleChange}
              onBlur={() => this.validator.showMessageFor("correo")}
              placeholder="Ej: maria@ejemplo.com"
            />
            <span className="mensaje-validacion">
              {this.validator.message("correo", correo, "required|email")}
            </span>
          </div>

          <div className="campo-grupo">
            <label htmlFor="telefono">Teléfono</label>
            <input
              id="telefono"
              type="text"
              name="telefono"
              value={telefono}
              onChange={this.handleChange}
              onBlur={() => this.validator.showMessageFor("telefono")}
              placeholder="Ej: 987654321"
            />
            <span className="mensaje-validacion">
              {this.validator.message("telefono", telefono, "required|numeric|min:8")}
            </span>
          </div>

          <div className="campo-grupo">
            <label htmlFor="comentario">Comentario</label>
            <textarea
              id="comentario"
              name="comentario"
              rows="4"
              value={comentario}
              onChange={this.handleChange}
              onBlur={() => this.validator.showMessageFor("comentario")}
              placeholder="Escribe aquí tu comentario..."
            />
            <span className="mensaje-validacion">
              {this.validator.message("comentario", comentario, "required|min:10")}
            </span>
          </div>

          <button type="submit" className="btn-enviar" disabled={enviando}>
            {enviando ? "Guardando..." : "Guardar en Firestore"}
          </button>
        </form>
      </div>
    );
  }
}

export default FormularioFirestore;