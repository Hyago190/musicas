import express from "express"
import cors from "cors"
import mysql2 from "mysql2"
import "dotenv/config"

const app = express()

app.use(cors())
app.use(express.json())

const sql = mysql2.createPool({
    host: process.env.HOST_BANCO,
    user: process.env.USUARIO_BANCO,
    password: process.env.SENHA_BANCO,
    database: process.env.NOME_BANCO
})

function dadosValidos(titulo, artista, genero, ano, duracao) {
    return typeof titulo === "string" && titulo.trim() !== "" && titulo.length <= 100 &&
        typeof artista === "string" && artista.trim() !== "" && artista.length <= 100 &&
        typeof genero === "string" && genero.trim() !== "" && genero.length <= 50 &&
        Number.isInteger(ano) && ano > 0 && ano <= 2147483647 &&
        Number.isInteger(duracao) && duracao > 0 && duracao <= 2147483647
}

// Listar todas as músicas
app.get("/", (request, response) => {
    const comandoSelect = "SELECT * FROM musicas_hyago"

    sql.query(comandoSelect, (error, data) => {
        if (error) {
            console.log(error)
            return response.status(500).json({ mensagem: "Erro ao listar as músicas." })
        }

        response.json(data)
    })
})

// Cadastrar uma música
app.post("/cadastrar", (request, response) => {
    const { titulo, artista, genero, ano, duracao } = request.body || {}

    if (!dadosValidos(titulo, artista, genero, ano, duracao)) {
        return response.status(400).json({ mensagem: "Preencha os campos com dados válidos." })
    }

    const comandoInsert = "INSERT INTO musicas_hyago(titulo, artista, genero, ano, duracao) VALUES (?, ?, ?, ?, ?)"

    sql.query(comandoInsert, [titulo, artista, genero, ano, duracao], (error) => {
        if (error) {
            console.log(error)
            return response.status(500).json({ mensagem: "Erro ao cadastrar a música." })
        }

        response.status(201).json({ mensagem: "Música cadastrada com sucesso!" })
    })
})

// Apagar uma música pelo ID
app.delete("/apagar/:id", (request, response) => {
    const { id } = request.params
    const comandoDelete = "DELETE FROM musicas_hyago WHERE id = ?"

    sql.query(comandoDelete, [id], (error, data) => {
        if (error) {
            console.log(error)
            return response.status(500).json({ mensagem: "Erro ao apagar a música." })
        }

        if (data.affectedRows === 0) {
            return response.status(404).json({ mensagem: "Música não encontrada." })
        }

        response.json({ mensagem: "Música apagada com sucesso!" })
    })
})

// Buscar uma música pelo ID
app.get("/musica/:id", (request, response) => {
    const { id } = request.params
    const comandoSelect = "SELECT * FROM musicas_hyago WHERE id = ?"

    sql.query(comandoSelect, [id], (error, data) => {
        if (error) {
            console.log(error)
            return response.status(500).json({ mensagem: "Erro ao buscar a música." })
        }

        if (data.length === 0) {
            return response.status(404).json({ mensagem: "Música não encontrada." })
        }

        response.json(data[0])
    })
})

// Editar uma música pelo ID
app.put("/editar/:id", (request, response) => {
    const { id } = request.params
    const { titulo, artista, genero, ano, duracao } = request.body || {}

    if (!dadosValidos(titulo, artista, genero, ano, duracao)) {
        return response.status(400).json({ mensagem: "Preencha os campos com dados válidos." })
    }

    const comandoUpdate = "UPDATE musicas_hyago SET titulo = ?, artista = ?, genero = ?, ano = ?, duracao = ? WHERE id = ?"

    sql.query(comandoUpdate, [titulo, artista, genero, ano, duracao, id], (error, data) => {
        if (error) {
            console.log(error)
            return response.status(500).json({ mensagem: "Erro ao editar a música." })
        }

        if (data.affectedRows === 0) {
            return response.status(404).json({ mensagem: "Música não encontrada." })
        }

        response.json({ mensagem: "Música alterada com sucesso!" })
    })
})

// A Vercel usa o app exportado; localmente, abrimos a porta 3000.
if (!process.env.VERCEL) {
    app.listen(3000, () => {
        console.log("Servidor online")
    })
}

export default app
