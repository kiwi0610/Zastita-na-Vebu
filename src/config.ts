export interface Podesavanja {
    port: number;
}

// Čita port iz okruženja; ako promenljiva nije definisana, vraća podrazumevanu vrednost
function procitajPort(imePromenljive: string, podrazumevano: number): number {
    const sirovaVrednost = process.env[imePromenljive];

    if (sirovaVrednost === undefined || sirovaVrednost.trim() === "") {
        return podrazumevano;
    }
    const brojPorta = Number(sirovaVrednost);

    // TCP port mora biti između 1 i 65535
    if (!Number.isInteger(brojPorta) || brojPorta < 1 || brojPorta > 65535) {
        throw new Error(
            `Greška u konfiguraciji: ${imePromenljive} mora biti ceo broj od 1 do 65535. Dobijeno: ${sirovaVrednost}`
        );
    }
    return brojPorta;
}

export const config: Podesavanja = {
    port: procitajPort("PORT", 3000),
};
