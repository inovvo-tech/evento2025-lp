/**
 * Lambda function para processar inscrições na lista de espera
 * Hidro Tech Day 2027
 * 
 * Salva os dados no DynamoDB e envia notificação por email ao admin.
 */

exports.handler = async (event) => {
  try {
    const body = JSON.parse(event.body);
    const { name, email, company, position, source, timestamp } = body;

    // Validate required fields
    if (!name || !email || !company || !position) {
      return {
        statusCode: 400,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ message: 'Todos os campos são obrigatórios' })
      };
    }

    const AWS = require('aws-sdk');
    const dynamoDB = new AWS.DynamoDB.DocumentClient({ region: process.env.AWS_REGION });
    const ses = new AWS.SES({ region: process.env.SES_REGION || 'us-east-1' });

    // Save to DynamoDB
    await dynamoDB.put({
      TableName: process.env.TABLE_NAME,
      Item: {
        email,
        name,
        company,
        position,
        source: source || 'waitlist-2027',
        timestamp: timestamp || new Date().toISOString()
      }
    }).promise();

    // Send notification email to admin
    await ses.sendEmail({
      Source: 'no-reply@' + process.env.DOMAIN_NAME,
      Destination: {
        ToAddresses: [process.env.NOTIFICATION_EMAIL]
      },
      Message: {
        Subject: {
          Data: 'Nova inscrição - Lista de Espera Hidro Tech Day 2027'
        },
        Body: {
          Text: {
            Data: `Nova inscrição na lista de espera - Hidro Tech Day 2027

Nome: ${name}
Email: ${email}
Empresa: ${company}
Cargo: ${position}
Origem: ${source || 'waitlist-2027'}
Data/Hora: ${timestamp || new Date().toISOString()}`
          }
        }
      }
    }).promise();

    return {
      statusCode: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ 
        message: 'Inscrição realizada com sucesso!'
      })
    };
  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ message: 'Erro interno. Tente novamente.' })
    };
  }
};
