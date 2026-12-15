#!/usr/bin/env python3
"""One catalogue behavior with explicit and isolated edition bindings."""
from pathlib import Path

HERE=Path(__file__).resolve().parent
BINDINGS={
    'official':('stride_v1_gyms','stride_v1_equipment','stride_v1','stride-officiel'),
    'demo':('demo_gyms','demo_equipment','stride_demo','stride-demo'),
}

def catalogue_index(s,edition):
    gyms,equipment,rpc,_=BINDINGS[edition]
    for old,new in {
        "gymAPI('demo_gyms?":f"gymAPI('{gyms}?",
        "gymAPI('demo_equipment?":f"gymAPI('{equipment}?",
        "await gymAPI('rpc/stride_absence_catalogue').catch(()=>null)":f"await gymAPI('rpc/{rpc}_catalogue_reviews').catch(()=>null)",
        "Catalogue commun en lecture. Les modifications restent sur cet appareil. Tes réglages et performances restent personnels.":"Les salles et les équipements publiés sont communs. Ton profil, tes séances et tes performances restent personnels.",
        "Catalogue commun à jour · modifications sur cet appareil":"Catalogue commun à jour",
        "Tous les équipements sont présumés disponibles. Le catalogue commun est consultable ici. Tes modifications restent sur cet appareil. Les exercices dépendants sont automatiquement exclus.":"Par défaut, les équipements sont présumés disponibles. Une présence peut être confirmée ; il faut deux signalements pour confirmer une absence dans le catalogue.",
        "onchange=\"inventoryStatus(":"onchange=\"strideOfficialInventoryStatus(",
        "+btn('Ajouter une salle',\"document.getElementById('dashsettings').remove();addGym()\")":"+btn('Ajouter une salle',\"document.getElementById('dashsettings').remove();addGym()\")+strideOfficialShareControls()",
        " strideApplyReportedAbsence(facilities,votes);":" stridePreserveConfirmedAbsence(facilities,rows);\n strideApplyReportedAbsence(facilities,votes);",
        "strideReportAbsenceDialog(gym,equipment);":"strideReportAbsenceDialog(gym,equipment,a);",
        "(g.reportReview?.includes(k)&&!g.absent.includes(k)?' · À vérifier':'')":"(g.reportReview?.includes(k)?' · À vérifier':'')",
    }.items():
        if old!=new:
            if old not in s: raise ValueError(f'Catalogue integration missing in {edition}: {old[:90]}')
            s=s.replace(old,new)
    return s

def catalogue_script(edition):
    _,_,rpc,store=BINDINGS[edition]
    s=(HERE/'stride-official-catalogue.js').read_text()
    return s.replace('rpc/stride_v1_catalogue_change',f'rpc/{rpc}_catalogue_change').replace('stride-officiel-catalogue-contribution-v1',f'{store}-catalogue-contribution-v1')

def demo_sql():
    s=(HERE/'stride-v1-shared-catalogue.sql').read_text()
    for old,new in {'stride_catalogue_private':'stride_demo_catalogue_private','stride_v1_gyms_no_duplicate':'stride_demo_gyms_no_duplicate','public.stride_v1_gyms':'public.demo_gyms','public.stride_v1_equipment':'public.demo_equipment','public.stride_v1_catalogue_':'public.stride_demo_catalogue_','92413':'92414'}.items():
        s=s.replace(old,new)
    if 'stride_v1_' in s or 'stride_catalogue_private' in s:
        raise ValueError('Official catalogue reference in Demo migration')
    return s
