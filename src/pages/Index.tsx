import { useState, useCallback } from "react";
import { Shield, Loader2, ScanFace, Users, UserPlus, CheckCircle2, XCircle, RefreshCw } from "lucide-react";
import CameraCapture, { FaceResult } from "@/components/CameraCapture";
import QuickRegister, { RegisterPayload } from "@/components/QuickRegister";
import { useFaceRecognition } from "@/hooks/useFaceRecognition";
import { distanceToSimilarityPercent } from "@/lib/faceDescriptorSimilarity";

type Tab = "recognition" | "people" | "register";
export default function Index() {
  const { loading, loadError, modelsLoaded, dbReady, persons, matchAllFaces, addPerson } = useFaceRecognition();
  const [tab, setTab] = useState<Tab>("recognition");
  const [scanning, setScanning] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [faceResults, setFaceResults] = useState<FaceResult[]>([]);
  const [registerImage, setRegisterImage] = useState<string | null>(null);
  const [registerFromUnknown, setRegisterFromUnknown] = useState(false);

  const handleRecognition = useCallback(async (imageDataUrl: string) => {
    setCapturedImage(imageDataUrl); setScanning(true);
    try { const img = new Image(); img.src = imageDataUrl; await new Promise<void>((resolve,reject)=>{img.onload=()=>resolve();img.onerror=()=>reject();}); setFaceResults(await matchAllFaces(img)); }
    finally { setScanning(false); }
  }, [matchAllFaces]);

  const startRegister = (image?: string) => { setRegisterImage(image ?? null); setRegisterFromUnknown(Boolean(image)); setTab("register"); };
  const submitRegister = async (payload: RegisterPayload) => {
    if (!registerImage) return;
    await addPerson(payload.name, registerImage, { additionalPhotos: payload.additionalPhotos });
    setRegisterImage(null); setRegisterFromUnknown(false); setTab("people"); setCapturedImage(null); setFaceResults([]);
  };
  const resetScan = () => { setCapturedImage(null); setFaceResults([]); setScanning(false); };

  if (loadError) return <div className="min-h-screen grid place-items-center p-6 text-center"><div className="max-w-lg rounded-2xl border border-destructive/30 bg-card p-6"><h2 className="text-xl font-semibold">Não foi possível carregar os modelos</h2><p className="mt-3 text-muted-foreground">{loadError}</p><button className="mt-5 rounded-xl bg-primary px-4 py-2 text-primary-foreground" onClick={()=>window.location.reload()}>Tentar novamente</button></div></div>;
  if (!modelsLoaded || !dbReady || loading) return <div className="min-h-screen grid place-items-center gap-4 bg-background"><Loader2 className="h-10 w-10 animate-spin text-primary"/><p className="text-sm text-muted-foreground">Preparando reconhecimento facial...</p></div>;

  const known = faceResults.filter(r=>r.person); const unknown = faceResults.filter(r=>!r.person);
  const nav = [{id:"recognition" as Tab,label:"Reconhecimento",icon:ScanFace},{id:"people" as Tab,label:"Cadastrados",icon:Users},{id:"register" as Tab,label:"Novo cadastro",icon:UserPlus}];
  return <div className="min-h-screen bg-background text-foreground">
    <header className="sticky top-0 z-40 border-b border-border/70 bg-card/90 backdrop-blur-xl"><div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-4">
      <div className="flex items-center gap-3"><div className="rounded-xl border border-primary/30 bg-primary/10 p-2.5"><Shield className="h-6 w-6 text-primary"/></div><div><h1 className="text-lg font-bold tracking-tight">VisioFace</h1><p className="text-[10px] uppercase tracking-[.18em] text-muted-foreground">Reconhecimento facial inteligente</p></div></div>
      <div className="hidden sm:flex items-center gap-2 rounded-full border border-success/30 bg-success/5 px-3 py-1.5 text-xs text-success"><span className="h-2 w-2 rounded-full bg-success"/>Sistema operacional</div>
    </div><nav className="mx-auto flex max-w-5xl gap-2 px-3 pb-3 sm:px-4">{nav.map(n=>{const Icon=n.icon;return <button key={n.id} onClick={()=>{setTab(n.id);if(n.id!=="register")setRegisterImage(null);}} className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-3 py-3 text-xs font-semibold transition sm:text-sm ${tab===n.id?"bg-primary text-primary-foreground shadow-lg shadow-primary/15":"bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground"}`}><Icon className="h-4 w-4"/><span>{n.label}</span></button>;})}</nav></header>
    <main className="mx-auto max-w-5xl px-3 py-6 sm:px-5 sm:py-8">
      {tab==="recognition"&&<div className="space-y-5"><div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-[.18em] text-primary">Área de análise</p><h2 className="mt-1 text-2xl font-bold">Reconhecimento</h2><p className="mt-1 text-sm text-muted-foreground">Capture ou envie uma imagem para identificar rostos.</p></div><div className="rounded-xl border border-border bg-card px-4 py-2 text-sm"><span className="text-muted-foreground">Base: </span><strong>{persons.length}</strong><span className="text-muted-foreground"> pessoas</span></div></div>
        <div className="overflow-hidden rounded-2xl border border-border bg-card p-3 shadow-xl shadow-black/5 sm:p-5"><CameraCapture onCapture={()=>{}} onMultiCapture={handleRecognition} scanning={scanning} faceResults={faceResults}/></div>
        {faceResults.length>0&&<section className="rounded-2xl border border-border bg-card p-4 sm:p-5"><div className="flex items-center justify-between"><h3 className="font-semibold">Resultado da análise</h3><button onClick={resetScan} className="flex items-center gap-2 rounded-lg bg-muted px-3 py-2 text-xs font-semibold"><RefreshCw className="h-3.5 w-3.5"/>Nova análise</button></div><div className="mt-4 space-y-3">
          {known.map((r,i)=><div key={`k${i}`} className="flex items-center gap-3 rounded-xl border border-success/30 bg-success/5 p-3"><CheckCircle2 className="h-5 w-5 shrink-0 text-success"/><div className="min-w-0"><p className="font-semibold">{r.person!.name}</p><p className="text-xs text-muted-foreground">Correspondência de referência: {distanceToSimilarityPercent(r.distance)}%</p></div><span className="ml-auto text-xs font-semibold text-success">Identificado</span></div>)}
          {unknown.map((r,i)=><div key={`u${i}`} className="flex flex-wrap items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-3"><XCircle className="h-5 w-5 shrink-0 text-destructive"/><div className="flex-1"><p className="font-semibold">Rosto não reconhecido</p><p className="text-xs text-muted-foreground">Nenhuma correspondência encontrada na base.</p></div><button onClick={()=>startRegister(capturedImage??undefined)} className="rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground">Cadastrar pessoa</button></div>)}
          {faceResults.length===0&&<p className="text-sm text-muted-foreground">Nenhum rosto detectado.</p>}
        </div></section>}
        </div>}
      {tab==="people"&&<section className="space-y-5"><div><p className="text-xs font-semibold uppercase tracking-[.18em] text-primary">Base de referência</p><h2 className="mt-1 text-2xl font-bold">Pessoas cadastradas</h2><p className="mt-1 text-sm text-muted-foreground">A consulta apresenta apenas nomes. Fotografias não são exibidas nesta lista.</p></div><div className="rounded-2xl border border-border bg-card p-4 sm:p-5"><div className="mb-4 flex items-center justify-between"><span className="text-sm text-muted-foreground">Total de registros</span><span className="rounded-lg bg-primary/10 px-3 py-1.5 text-sm font-bold text-primary">{persons.length}</span></div>{persons.length===0?<p className="py-8 text-center text-sm text-muted-foreground">Nenhuma pessoa cadastrada.</p>:<ul className="divide-y divide-border">{persons.map((p,i)=><li key={p.id} className="flex items-center gap-3 py-3"><span className="grid h-9 w-9 place-items-center rounded-lg bg-muted text-xs font-bold text-muted-foreground">{String(i+1).padStart(2,"0")}</span><span className="font-medium">{p.name}</span><span className="ml-auto text-xs text-muted-foreground">Cadastro</span></li>)}</ul>}</div><button onClick={()=>startRegister()} className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 font-semibold text-primary-foreground"><UserPlus className="h-4 w-4"/>Cadastrar nova pessoa</button></section>}
      {tab==="register"&&<section className="space-y-5"><div><p className="text-xs font-semibold uppercase tracking-[.18em] text-primary">Adicionar à base</p><h2 className="mt-1 text-2xl font-bold">Novo cadastro</h2><p className="mt-1 text-sm text-muted-foreground">Informe um nome e uma imagem facial. Os rostos não aparecem na lista de cadastrados.</p></div>{registerImage?<QuickRegister capturedImage={registerImage} onRegister={submitRegister} onCancel={()=>{setRegisterImage(null);setTab(registerFromUnknown?"recognition":"people");}}/>:<div className="rounded-2xl border border-border bg-card p-3 shadow-xl shadow-black/5 sm:p-5"><p className="mb-3 text-sm font-medium">Capture ou envie a imagem que será usada como referência:</p><CameraCapture onCapture={(img)=>setRegisterImage(img)} onMultiCapture={(img)=>setRegisterImage(img)}/></div>}</section>}
    </main><footer className="border-t border-border/70 py-5"><p className="text-center text-xs text-muted-foreground">VisioFace · Projeto acadêmico de reconhecimento facial</p></footer>
  </div>;
}
