import { useState } from "react";
import SignUp from "./SignUp";
import Login from "./Login";
import Otp from "./Otp";

export default function Authentication(){
    
    const [mode, setMode] = useState("login");
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [entryMode, setEntryMode] = useState("login");

    const switchMode = () => {
        const nextMode = mode === "signup" ? "login" : "signup";
        setMode(nextMode);
        setEntryMode(nextMode);
    }

    const handleSubmit = event => event.preventDefault();

    if(mode === "signup") return <SignUp name={name} setName={setName} email={email} setEmail={setEmail} password={password} setPassword={setPassword} onSubmit={handleSubmit} onSwitch={switchMode} />
    if(mode === "otp") return <Otp email={email} entryMode={entryMode} onBack={() => setMode(entryMode)} />
    return <Login email={email} setEmail={setEmail} password={password} setPassword={setPassword} onSubmit={handleSubmit} onSwitch={switchMode} />
}