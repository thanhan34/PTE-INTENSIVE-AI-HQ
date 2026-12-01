'use client';
import type {ComponentProps} from 'react';import * as T from '@radix-ui/react-tabs';
export function Card({className='',...p}:ComponentProps<'section'>){return <section className={`glass ${className}`} {...p}/>;}
export function Button({className='',...p}:ComponentProps<'button'>){return <button className={`button ${className}`} {...p}/>;}
export function Input(p:ComponentProps<'input'>){return <input className="input" {...p}/>;}
export const Tabs=T.Root,TabsList=T.List,TabsTrigger=T.Trigger,TabsContent=T.Content;