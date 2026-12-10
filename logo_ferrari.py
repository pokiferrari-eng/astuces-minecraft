# -*- coding: utf-8 -*-
# Logo 3D "FERRARI STUDIO" en couleurs
# Genere : logo_ferrari_studio.glb (couleurs), .ply (couleurs), .obj (geometrie)

import os
import numpy as np
import trimesh
from shapely.geometry import Polygon as SPoly
from matplotlib.textpath import TextPath
from matplotlib.font_manager import FontProperties
from matplotlib.path import Path as MPath

ROUGE = [190, 15, 25, 255]
OR = [250, 190, 40, 255]
EPAISSEUR = 0.35


def boucles_du_texte(txt, taille):
    tp = TextPath((0, 0), txt, size=taille,
                  prop=FontProperties(family="Arial Black", weight="bold"))
    return [np.asarray(p, dtype=float) for p in tp.to_polygons() if len(p) >= 3]


def extruder_mot(txt, taille, couleur):
    boucles = boucles_du_texte(txt, taille)
    externes = [i for i, b in enumerate(boucles)
                if not any(MPath(a).contains_point(b[0])
                           for j, a in enumerate(boucles) if j != i)]
    pieces = []
    for i in externes:
        b = boucles[i]
        trous = []
        for j, bj in enumerate(boucles):
            if j == i or not MPath(b).contains_point(bj[0]):
                continue
            if not any(k != i and MPath(boucles[k]).contains_point(bj[0])
                       for k in externes):
                trous.append(bj.tolist())
        try:
            poly = SPoly(b, holes=trous)
            if not poly.is_valid:
                poly = poly.buffer(0)
            mesh = trimesh.creation.extrude_polygon(poly, height=EPAISSEUR)
        except Exception as e:
            print("  (!) lettre ignoree :", e)
            continue
        pieces.append(mesh)
    mot = trimesh.util.concatenate(pieces)
    mot.visual.face_colors = couleur
    return mot


def centrer_x(mesh):
    b = mesh.bounds
    mesh.apply_translation([-(b[0][0] + b[1][0]) / 2.0, 0, 0])


print("Construction des lettres...")
ferrari = extruder_mot("FERRARI", 1.00, ROUGE)
studio = extruder_mot("STUDIO", 0.52, OR)
centrer_x(ferrari)
centrer_x(studio)
studio.apply_translation([0, -1.15, 0])

redresse = trimesh.transformations.rotation_matrix(np.radians(-90), [1, 0, 0])
tilt = trimesh.transformations.rotation_matrix(np.radians(-18), [0, 1, 0])
for m in (ferrari, studio):
    m.apply_transform(redresse)
    m.apply_transform(tilt)

scene = trimesh.Scene()
scene.add_geometry(ferrari, node_name="ferrari")
scene.add_geometry(studio, node_name="studio")
combine = trimesh.util.concatenate([ferrari, studio])

scene.export("logo_ferrari_studio.glb")
combine.export("logo_ferrari_studio.ply")
combine.export("logo_ferrari_studio.obj")

for f in ("logo_ferrari_studio.glb", "logo_ferrari_studio.ply",
          "logo_ferrari_studio.obj"):
    print("OK : %s (%.0f Ko)" % (f, os.path.getsize(f) / 1024.0))
print("Termine !")
