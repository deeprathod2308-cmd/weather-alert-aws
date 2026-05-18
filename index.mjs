import https from "https";
import { SNSClient, PublishCommand } from "@aws-sdk/client-sns";

const sns = new SNSClient({ region: "us-east-2" });
const SNS_TOPIC_ARN = "arn:aws:sns:us-east-2:635026339474:weather-alerts";

export const handler = async (event) => {
  const url = `https://wttr.in/Ahmedabad?format=j1`;

  const weatherData = await new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = "";
      res.on("data", (chunk) => data += chunk);
      res.on("end", () => resolve(JSON.parse(data)));
    }).on("error", reject);
  });

  const temp = parseFloat(weatherData.current_condition[0].temp_C);
  const description = weatherData.current_condition[0].weatherDesc[0].value;
  const humidity = weatherData.current_condition[0].humidity;

  console.log(`Ahmedabad - Temp: ${temp}°C, ${description}`);

  if (temp > 35) {
    await sns.send(new PublishCommand({
      TopicArn: SNS_TOPIC_ARN,
      Subject: `Weather Alert - Ahmedabad`,
      Message: `Temperature Alert!\n\nCity: Ahmedabad\nTemperature: ${temp}°C\nCondition: ${description}\nHumidity: ${humidity}%\n\nStay hydrated!`
    }));
    console.log("Alert sent!");
  }

  return { statusCode: 200, body: `Temp: ${temp}°C, ${description}` };
};