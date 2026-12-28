'use client';
import { createContext, useContext } from 'react';

/** Whose pages these are, for the login cards. */
const Ctx = createContext<{ name: string; code: string } | null>(null);
export const useBrand = () => useContext(Ctx);
export function BrandProvider({ value, children }: { value: { name: string; code: string } | null; children: React.ReactNode }) { return <Ctx.Provider value={value}>{children}</Ctx.Provider>; }
