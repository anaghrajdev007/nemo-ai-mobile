import * as SecureStore from 'expo-secure-store';

export const API_BASE = (process.env.EXPO_PUBLIC_API_URL || 'https://nemo-finance-api.onrender.com/api').replace(/\/$/, '');
const TOKEN_KEY = 'nemo_auth_token';
let tokenCache: string | null = null;
export async function loadToken(){ tokenCache=await SecureStore.getItemAsync(TOKEN_KEY);return tokenCache; }
export async function saveToken(token:string){tokenCache=token;await SecureStore.setItemAsync(TOKEN_KEY,token);}
export async function clearToken(){tokenCache=null;await SecureStore.deleteItemAsync(TOKEN_KEY);}
export type User={id:string;name:string;email:string;currency:string;profile?:{onboardingComplete?:boolean;monthlyIncome?:number;monthlyExpenses?:number;financialGoals?:string[]}};
export type Transaction={_id:string;kind:'income'|'expense';amount:number;category:string;description:string;date:string};
export type Goal={_id:string;name:string;target:number;saved:number;targetDate?:string};
export type Budget={_id:string;month:string;category:string;limit:number;spent?:number;remaining?:number};
export type Dashboard={month:string;income:number;expenses:number;net:number;savingsRate:number|null;byCategory:Record<string,number>;transactionCount:number;budgets:Budget[];goals:Goal[]};
export type Conversation={_id:string;title:string;updatedAt?:string;messages?:{role:'user'|'assistant';content:string;createdAt:string}[]};
export async function request<T=any>(path:string,method='GET',body?:unknown):Promise<T>{
 const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),25000);
 try{const response=await fetch(`${API_BASE}${path}`,{method,headers:{Accept:'application/json',...(body!==undefined?{'Content-Type':'application/json'}:{}),...(tokenCache?{Authorization:`Bearer ${tokenCache}`}:{})},body:body===undefined?undefined:JSON.stringify(body),signal:controller.signal});const data=await response.json().catch(()=>({}));if(!response.ok)throw new Error(typeof data?.error==='string'?data.error:`Request failed (${response.status})`);return data as T;}
 catch(e:any){if(e?.name==='AbortError')throw new Error('Server took too long to respond. Please retry.');throw e;}finally{clearTimeout(timer);}
}
export async function uploadStatement(uri:string,fileName:string,mimeType='application/pdf'){
 const form=new FormData();form.append('file',{uri,name:fileName,type:mimeType} as any);
 const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),30000);
 try{const r=await fetch(`${API_BASE}/statements/preview`,{method:'POST',headers:{...(tokenCache?{Authorization:`Bearer ${tokenCache}`}:{})},body:form,signal:controller.signal});const data=await r.json().catch(()=>({}));if(!r.ok)throw new Error(data.error||`Upload failed (${r.status})`);return data as {entries:{date:string;description:string;amount:number;kind:'income'|'expense';category:string}[];warning:string;linesAnalyzed:number};}finally{clearTimeout(timer);}
}
export function money(value:number,compact=false){if(compact&&Math.abs(value)>=100000)return `₹${(value/100000).toFixed(1)}L`;if(compact&&Math.abs(value)>=1000)return `₹${(value/1000).toFixed(1)}k`;return `₹${Number(value||0).toLocaleString('en-IN',{maximumFractionDigits:0})}`;}
export const currentMonth=()=>new Date().toISOString().slice(0,7);
