import { getDB } from '../db';
import { promisify } from 'util';

type Agenda = {
    id?: number,
    data: Date,
    horario: string,
    name: string,
    email:string,
    medicoID: number,
    telefone: string
};

async function getAgendaByMedicoId(id: number){
    const sql = 'select * from Agenda where medicoId = ?';
    const values = [id];

    let connection;

    try {
        connection = await getDB();
        const query = promisify(connection.query).bind(connection);
        
        const response = await query({ sql, values });

        
        return response;


    } catch (error) {
        throw error;
    }
}

async function getAllAgenda(){
    const sql = 'select * from agenda';
    

    let connection;

    try {
        connection = await getDB();
        const query = promisify(connection.query).bind(connection);
        
        const response = await query(sql);

        
        return response;


    } catch (error) {
        throw error;
    }
}

async function insertNewAgenda(agenda: Agenda): Promise<void> {
    const sql = 'INSERT INTO Agenda (data, horario, name,email,medicoID,telefone) VALUES (STR_TO_DATE(?, \'%Y-%m-%d %H:%i:%s\'), ?, ?,?,?,?)';

    const values = [new Date(agenda.data).toISOString().slice(0, 19).replace('T', ' '), agenda.horario, agenda.name, agenda.email, agenda.medicoID,agenda.telefone];

    console.log("valores que chegaram no controler da agenda",values);
    let connection;

    try {
        connection = await getDB();
        const query = promisify(connection.query).bind(connection);

        await query({ sql, values });
        console.log("Agenda inserida com sucesso!");
    } 
    catch (error) {
        console.error("Erro ao executar a query:", error);
        throw error;
    }
};
async function deleteAgendaById(id: number): Promise<void> {
    const sql = 'DELETE FROM Agenda WHERE id = ?';
    const values = [id];

    let connection;

    try {
        connection = await getDB();
        const query = promisify(connection.query).bind(connection);

        await query({ sql, values });
    }
    catch (error) {
        throw error;
    }
}

async function getAllAgendaMedNames(){
    const sql = `select P.name as 'medico', A.data, A.name, A.email, A.telefone from Agenda A inner join Medico M on 
    A.medicoID = M.id inner join Funcionario F on M.funcionarioID = F.id inner join Pessoa P on F.pessoaID = P.id
    order by A.data;`;
    

    let connection;

    try {
        console.log("iniciou a req controller");
        connection = await getDB();
        const query = promisify(connection.query).bind(connection);
        console.log("Terminou a req");
        
        const response = await query(sql);
        console.log("Exec a query");
        console.log(response);
        return response;
        


    } catch (error) {
        console.log(error);
        throw error;
    }
}


async function getAppointmentsByPatientId(patientId: number){
    // First get the patient's name
    const patientSql = `SELECT P.name as patientName 
                        FROM Paciente Pa 
                        INNER JOIN Pessoa P ON Pa.pessoaId = P.id 
                        WHERE Pa.id = ?`;
    
    // Then get appointments for that patient by name
    const appointmentsSql = `SELECT A.id, A.data, A.horario, A.name as patientName, A.email, A.telefone,
                                   P.name as doctorName, M.especialidade
                            FROM Agenda A 
                            INNER JOIN Medico M ON A.medicoID = M.id 
                            INNER JOIN Funcionario F ON M.funcionarioID = F.id 
                            INNER JOIN Pessoa P ON F.pessoaID = P.id
                            WHERE A.name = ?
                            ORDER BY A.data DESC, A.horario DESC`;

    let connection;

    try {
        connection = await getDB();
        const query = promisify(connection.query).bind(connection);
        
        // Get patient name first
        const patientResult = await query({ sql: patientSql, values: [patientId] });
        
        if (patientResult.length === 0) {
            return []; // Patient not found
        }
        
        const patientName = patientResult[0].patientName;
        
        // Get appointments for this patient
        const appointments = await query({ sql: appointmentsSql, values: [patientName] });
        
        return appointments;
    } catch (error) {
        console.log(error);
        throw error;
    }
}

export { getAllAgenda,getAgendaByMedicoId,insertNewAgenda,deleteAgendaById, getAllAgendaMedNames, getAppointmentsByPatientId };