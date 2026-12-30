const MODEL="gemini-3.5-flash-lite";
function json(data,status=200){return new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"}})}
export async function onRequestPost({request,env}){
 if(!env.GEMINI_API_KEY)return json({error:"A IA ainda não foi configurada. Falta cadastrar GEMINI_API_KEY no Cloudflare."},503);
 try{
  const body=await request.json();if(!Array.isArray(body.meals)||body.meals.length>40)return json({error:"Dados de refeições inválidos."},400);
  const safe={profile:body.profile&&typeof body.profile==="object"?body.profile:{},meals:body.meals.map(m=>({food:String(m.food||"").slice(0,160),calories:Number(m.calories)||0,protein:Number(m.protein)||0,carbs:Number(m.carbs)||0,fat:Number(m.fat)||0})),waterMl:Math.max(0,Math.min(10000,Number(body.waterMl)||0)),steps:Math.max(0,Math.min(100000,Number(body.steps)||0))};
  const prompt="Você é um assistente educativo de hábitos alimentares. Com base nos dados do dia, escreva um resumo acolhedor em português brasileiro com no máximo 130 palavras. Aponte observações práticas e gentis sobre refeições, hidratação e atividade, sem julgar. Não diagnostique, não prescreva dietas, suplementos, jejum ou metas clínicas, não recomende restrição extrema e não trate estimativas como medições. Se houver dados insuficientes, diga isso. Informe que não substitui nutricionista. Dados: "+JSON.stringify(safe);
  const response=await fetch("https://generativelanguage.googleapis.com/v1beta/models/"+(env.GEMINI_MODEL||MODEL)+":generateContent",{method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":env.GEMINI_API_KEY},body:JSON.stringify({contents:[{role:"user",parts:[{text:prompt}]}],generationConfig:{temperature:.35,maxOutputTokens:350}})});
  const result=await response.json();if(!response.ok)return json({error:response.status===429?"Limite de uso da IA atingido. Tente mais tarde.":"O Gemini não conseguiu analisar agora."},502);
  const summary=result?.candidates?.[0]?.content?.parts?.map(p=>p.text||"").join("").trim();if(!summary)return json({error:"A IA não retornou um resumo."},502);return json({summary});
 }catch{return json({error:"Não foi possível processar os dados. Tente novamente."},500)}
}