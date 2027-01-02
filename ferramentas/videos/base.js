/* carrega os exercícios e o boneco direto de www/, para os vídeos saírem iguais às telas */
const fs=require('fs'),path=require('path'),C=require('@napi-rs/canvas');
const ler=f=>fs.readFileSync(path.join(__dirname,'../../www',f),'utf8'), TRAB=process.env.TRAB||path.join(__dirname,'trabalho'); fs.mkdirSync(TRAB+'/audio',{recursive:true});
const G=new Function(['dados.js','corpo.js','logica.js','academia.js'].map(ler).join('\n')+';return {EX,COR,ESCADA,FAMN,corpo,articula,poseEm,mistura,MOVEIS,cap,circ,suave,entreP,soma2,uni,dif};')();
module.exports={C,G,fs,path,TRAB};
