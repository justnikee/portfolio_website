"""Open in Blender's Scripting workspace and Run Script. Press Space to play.
Each prop gets a new independent scene. Change PROPS to build a subset.
No existing scene, object, material or file is removed. See README for batch renders.
"""
import bpy
import math
import sys
from math import sin, cos, pi, radians as rad
from mathutils import Vector
from pathlib import Path

PROPS = ("drive", "cup", "key", "battery")
FRAMES = 60
SIZE = 480
SAMPLES = 12


def material(name, color, metal=0, rough=.34, gloss=0, glow=0):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1)
    if bpy.app.version < (5, 0, 0):
        mat.use_nodes = True
    bsdf = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Base Color"].default_value = mat.diffuse_color
    bsdf.inputs["Metallic"].default_value = metal
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Coat Weight"].default_value = gloss
    if glow:
        bsdf.inputs["Emission Color"].default_value = mat.diffuse_color
        bsdf.inputs["Emission Strength"].default_value = glow
    return mat


def studio(name):
    global scene, root, paper, porcelain, ink, chrome, alloy, lime, juice, glow
    scene = bpy.data.scenes.new("Studio • " + name)
    bpy.context.window.scene = scene
    scene.render.engine = "CYCLES"
    scene.cycles.samples = SAMPLES
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 4
    scene.render.film_transparent = True
    scene.render.resolution_x = scene.render.resolution_y = SIZE
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.fps = 24
    scene.frame_start, scene.frame_end = 1, FRAMES
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"
    world = bpy.data.worlds.new("Soft studio")
    world.color = (.36, .37, .4)
    scene.world = world
    camera = bpy.data.cameras.new("Product lens")
    camera.type = "ORTHO"
    camera.ortho_scale = 5.2
    scene.camera = add("Camera", camera, None, (0, -12, 0))
    scene.camera.rotation_euler.x = pi/2
    for title, pos, power, w, h, tint in [
        ("Silk", (-4, -5, 6), 570, 4, 5, (1, .93, .82)),
        ("Strip", (4, -2, 2), 190, .85, 5, (.85, .91, 1)),
        ("Rim", (4.8, 3, 5), 740, 3, 2, (1, .97, .89)),
        ("Bounce", (-2, -4, -3), 95, 4, 1, (1, .98, .9)),
    ]:
        light = bpy.data.lights.new(title, "AREA")
        light.energy, light.shape, light.size, light.size_y = power, "RECTANGLE", w, h
        light.color = tint
        add(title, light, None, pos).rotation_euler = (-Vector(pos)).to_track_quat("-Z", "Y").to_euler()
    root = add("Turntable", None)
    paper = material("Oat", (.83, .77, .68), rough=.48)
    porcelain = material("Ivory", (.94, .89, .77), rough=.27, gloss=.25)
    ink = material("Carbon", (.009, .009, .011), rough=.38)
    chrome = material("Polished nickel", (.73, .71, .68), .94, .205)
    alloy = material("Satin silver", (.56, .54, .51), .83, .335)
    lime = material("Chartreuse", (.49, .91, .003), .16, .21, .55)
    juice = material("Citrus", (.44, .88, .001), .07, .22, .16)
    glow = material("Charge", (.58, 1, .008), rough=.24, glow=.5)


def add(name, data, parent=None, pos=(0, 0, 0)):
    obj = bpy.data.objects.new(name, data)
    scene.collection.objects.link(obj)
    obj.parent = parent
    obj.location = pos
    return obj


def finish(obj, name, parent, pos, mat, bevel=0, smooth=False):
    obj.name, obj.parent, obj.location = name, parent, pos
    obj.data.materials.append(mat)
    if smooth or bevel:
        for face in obj.data.polygons:
            face.use_smooth = True
    if bevel:
        edge = obj.modifiers.new("Soft edges", "BEVEL")
        edge.width, edge.segments, edge.harden_normals = bevel, 6, True
        obj.modifiers.new("Face normals", "WEIGHTED_NORMAL")
    return obj


def box(parent, name, pos, size, mat, bevel=.035):
    bpy.ops.mesh.primitive_cube_add(size=1)
    obj = bpy.context.object
    for v in obj.data.vertices:
        v.co.x *= size[0]
        v.co.y *= size[1]
        v.co.z *= size[2]
    return finish(obj, name, parent, pos, mat, bevel)


def cylinder(parent, name, z, r, h, mat, edge=.025, top=None):
    bpy.ops.mesh.primitive_cone_add(vertices=96, radius1=r, radius2=top or r, depth=h)
    return finish(bpy.context.object, name, parent, (0, 0, z), mat, edge)


def ring(parent, name, z, r, tube, mat):
    bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=tube, major_segments=96, minor_segments=16)
    return finish(bpy.context.object, name, parent, (0, 0, z), mat, smooth=True)


def bead(parent, name, pos, radius, mat):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=radius)
    return finish(bpy.context.object, name, parent, pos, mat, smooth=True)


def plate(parent, name, pos, outline, thickness, mat, bevel=.02, flare=1):
    # X/Z outline in counter-clockwise order. Face the camera along -Y.
    n = len(outline)
    verts = [(x*s, y, z*s) for s, y in [(1, -thickness/2), (flare, thickness/2)] for x, z in outline]
    faces = [tuple(range(n)), tuple(reversed(range(n, 2*n)))]
    faces += [(i, i+n, (i+1)%n+n, (i+1)%n) for i in range(n)]
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    return finish(add(name, mesh), name, parent, pos, mat, bevel)


def label(parent, text, pos, size, mat):
    data = bpy.data.curves.new(text, "FONT")
    data.align_x = data.align_y = "CENTER"
    data.body, data.size, data.extrude = text, size, .004
    data.bevel_depth = .002
    data.materials.append(mat)
    obj = add(text, data, parent, pos)
    obj.rotation_euler.x = pi/2
    return obj


def keyframe(obj, channel, value, frame):
    setattr(obj, channel, value)
    obj.keyframe_insert(data_path=channel, frame=frame)


def pose(frame, angles, pos=(0, 0, 0)):
    keyframe(root, "rotation_euler", tuple(map(rad, angles)), frame)
    keyframe(root, "location", pos, frame)


def usb_drive():
    scene.camera.data.ortho_scale = 4.95
    box(root, "Shell", (0, 0, .39), (1.52, .7, 3.32), lime, .27)
    box(root, "Track surround", (0, -.32, .36), (.79, .105, 2.12), lime, .05)
    box(root, "Track", (0, -.369, .36), (.65, .04, 1.93), material("Recess", (.18, .29, .003)), .019)
    box(root, "Lanyard socket", (0, -.336, 1.65), (.63, .05, .17), ink, .023)
    box(root, "Mouth", (0, 0, -1.263), (1.09, .41, .04), ink, .014)
    slider = add("Moving carriage", None, root)
    box(slider, "Thumb pad", (0, -.427, -.08), (.59, .22, .95), porcelain, .109)
    for i in range(4):
        box(slider, "Grip", (0, -.542, -.3 + i*.15), (.42, .08, .076), paper, .036)
    box(slider, "USB shield", (0, 0, -1.64), (.99, .355, .92), alloy, .045)
    box(slider, "Socket", (0, 0, -2.102), (.90, .283, .014), ink, .006)
    box(slider, "Insert", (0, .066, -2.112), (.855, .1, .015), paper, .006)
    gold = material("Contacts", (.93, .46, .08), .8, .24)
    for x in [-.235, .235]:
        box(slider, "Retainer", (x, -.178, -1.77), (.17, .012, .185), ink, .005)
        box(slider, "Contact", (x, -.187, -1.81), (.137, .01, .076), gold, .004)
    for f, u in [(1, 0), (9, 0), (22, 1), (35, 1), (48, 0), (61, 0)]:
        keyframe(slider, "location", (0, 0, u*.89), f)
    for f, angle, y in [(1, 42, -18), (29, 20, 27), (48, 36, -6), (61, 42, -18)]:
        pose(f, (-23, angle, y))


def enter_key():
    scene.camera.data.ortho_scale = 5.15
    outline = [(-.95, -1.41), (.98, -1.41), (.98, .44), (1.41, .44), (1.41, 1.41), (-.95, 1.41)]
    plate(root, "Switch base", (0, .37, 0), outline, .25, ink, .09, 1.035)
    plate(root, "Light guide", (0, .18, 0), outline, .16, lime, .06)
    cap = add("Spring travel", None, root)
    plate(cap, "Sculpted keycap", (0, -.18, 0), outline, .68, paper, .122, 1.105)
    label(cap, "Enter", (0, -.525, .65), .62, ink)
    arrow = [(-.57, -.29), (-.12, -.64), (-.12, -.39), (.53, -.39), (.53, .36), (.35, .36), (.35, -.19), (-.12, -.19), (-.12, .06)]
    plate(cap, "Return mark", (0, -.526, -.32), arrow, .018, ink, .006)
    for f, y in [(1, 0), (15, 0), (20, .21), (24, .21), (30, -.035), (34, 0), (39, .21), (42, .21), (49, -.03), (54, 0), (61, 0)]:
        keyframe(cap, "location", (0, y, 0), f)
    for f, a, b in [(1, -22, -23), (29, 6, 29), (61, -22, -23)]:
        pose(f, (-21, a, b), (-.1, 0, 0))


def battery():
    scene.camera.data.ortho_scale = 5.24
    cylinder(root, "Cell", -.1, .77, 3.85, alloy, .085)
    cylinder(root, "Paper sleeve", -.1, .78, 3.51, porcelain, .028)
    cylinder(root, "Negative band", -1.38, .787, .85, ink, .021)
    label(root, "AA", (0, -.793, -1.4), .38, porcelain)
    ring(root, "Crimp", 1.74, .694, .072, chrome)
    ring(root, "Gasket", 1.814, .574, .018, ink)
    cylinder(root, "Top", 1.816, .54, .06, chrome)
    cylinder(root, "Terminal", 1.93, .314, .23, alloy, .058)
    label(root, "+", (0, -.787, 1.35), .37, ink)
    bolt = [(-.19, .04), (.025, .04), (-.11, -.49), (.24, .12), (.049, .12), (.19, .58)]
    mark = plate(root, "Lightning", (0, 0, .46), bolt, .08, ink, .008)
    for v in mark.data.vertices:
        v.co.y -= (.78**2 - v.co.x**2)**.5 - .012
    for i in range(3):
        z = -.747 + .21*i
        box(root, "Battery bar", (0, -.78, z), (.53, .032, .14), ink, .014)
        bar = box(root, "Power", (0, -.803, z), (.476, .025, .095), glow, .012)
        for f, scale in [(1, .001), (9+7*i, .001), (15+7*i, 1), (41, 1), (54, .001), (61, .001)]:
            keyframe(bar, "scale", (scale, scale, scale), f)
            keyframe(bar, "location", (0, -.78 - .023*scale, z), f)
    for f, a, b in [(1, 24, 2), (18, 10, -21), (36, 4, 16), (61, 24, 2)]:
        pose(f, (18, a, b))


def coffee():
    """Tilted frustum with a free surface and a gravity-driven, moving spill."""
    import numpy as np
    from math import sqrt, tan, acos

    # 35 mm per Blender unit. Film at 40% real speed, including the cup motion.
    duration, fps, hz = 2.5, 48, 480
    gravity = 9.81 / .035 * .40**2
    radius, lip, taper = 1.287, 1.521, .123
    r0 = 1.244 - taper * 1.45
    initial_level = 1.236
    scene.render.fps = fps
    scene.frame_end = round(fps * duration)
    scene.camera.data.ortho_scale = 5.35
    # Elevate the lens instead of tilting the cup toward it. Z is true up.
    elevation = rad(21)
    scene.camera.location = (0, -12*cos(elevation), 12*sin(elevation))
    scene.camera.rotation_euler.x = pi/2 - elevation
    offset = (-.27, 0, -.03)
    root.location = offset
    cylinder(root, "Sleeve", -.31, 1.016, 1.58, porcelain, .042, 1.217)
    ring(root, "Foot", -1.55, .875, .042, porcelain)
    ring(root, "Rolled lip", 1.454, radius, .067, porcelain)
    badge = box(root, "Code badge", (0, -1.111, -.23), (1.04, .175, .71), ink, .086)
    badge.rotation_euler.x = rad(7)
    label(badge, "</>", (0, -.092, 0), .48, porcelain)

    def ease(t):
        t = min(1, max(0, t))
        return t*t*t*(t*(6*t - 15) + 10)

    def tilt(t):
        return rad(7 + 14*ease((t-.12)/.89) - 17*ease((t-.99)/.79) + 3*ease((t-1.82)/.63))

    def yaw(t):
        return rad(-8 - 9*ease(t/1.1) + 9*ease((t-1.1)/1.4))

    def geometry(name, coords, parent, mat, caps=True):
        rows, n, _ = coords.shape
        faces = []
        for i in range(rows-1):
            for j in range(n):
                a, b = i*n+j, i*n+(j+1)%n
                faces.append((a, b, b+n, a+n))
        if caps:
            faces += [tuple(reversed(range(n))), tuple(range((rows-1)*n, rows*n))]
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata(coords.reshape(-1, 3).tolist(), [], faces)
        mesh.update()
        return finish(add(name, mesh), name, parent, (0, 0, 0), mat, smooth=True)

    def lathe(profile, n=96):
        phi = np.arange(n) * (2*pi/n)
        return np.array([np.stack((r*np.cos(phi), r*np.sin(phi), z+0*phi), axis=-1)
                         for r, z in profile])

    # Both the inside wall and the rolled rim are exposed during the pour.
    geometry("Hollow paper cup", lathe([(.86, -1.605), (.91, -1.59), (.92, -1.52),
             (1.285, 1.45), (1.244, 1.45), (.881, -1.50), (.85, -1.53)]), root, paper)

    # Integrate the first gravity-wave mode at ten substeps per frame. The
    # driving term models the horizontal acceleration as the cup rotates.
    dt = 1/hz
    omega = sqrt(1.841 * gravity / radius)
    wave = speed = 0.
    # Volume of a cone cut by a sloping plane, up to a fixed base offset.
    initial = pi/(3*taper)*(r0 + taper*initial_level)**3 / (1-(taper*tan(tilt(0)))**2)**1.5
    volume = initial
    states = []
    for i in range(round(duration*hz)+1):
        t = i*dt
        a = tilt(t)
        accel = (tilt(t+dt) - 2*a + tilt(t-dt))/dt**2
        speed += dt*(.72*accel - 2*.28*omega*speed - omega**2*wave)
        wave += speed*dt
        # Blend the small volume loss back in only during recovery to loop.
        recover = ease((t-1.63)/.87)
        m = tan(a + (1-recover)*wave)
        v = volume + (initial-volume)*recover
        h = ((3*taper*v/pi)**(1/3)*sqrt(1-(taper*m)**2)-r0)/taper
        head = max(0, (h + m*radius - lip)*cos(a))
        half = acos(min(1, max(-1, (lip-h)/(m*radius)))) if m > 0 else 0
        # Critical depth over a rounded crest. Integrate the velocity over
        # the wet arc to get the discharge removed from the cup this step.
        depth = 2*head/3
        discharge = 0.
        if depth:
            for j in range(16):
                angle = half*(j+.5)/16
                d = max(0, depth - 2/3*m*radius*(1-cos(angle))*cos(a))
                discharge += .8 * 2*radius*half/16 * d*sqrt(gravity*d)
        volume -= discharge*dt
        states.append((a, yaw(t), h, m, depth, half, discharge))
    states = np.array(states)
    scene["spill_ml"] = round((initial-volume)*.035**3 * 1e6, 2)

    # The last surface ring intersects the tapered wall. At the low side it
    # passes over the rolled lip, with a small meniscus on the dry side.
    phi = np.arange(96)*2*pi/96
    c, s = np.cos(phi), np.sin(phi)
    q = np.array([.001, .15, .30, .45, .60, .74, .84, .91, .95, .975, .99, 1])[:, None]

    def surface(index):
        a, _, h, m, depth, half, _ = states[index]
        wet = np.clip((h+m*radius*c-lip+.014)/.043, 0, 1)
        reach = (r0+taper*h)/(1-taper*m*c)
        r = q*(np.minimum(reach+.006, 1.251) + wet*.064)
        z = h + m*r*c
        z -= np.maximum(0, z-lip)/3 * q**6
        z += (.024*(1-wet) - .006)*q**45
        ripple = .022*sin(pi*index/(duration*hz))**2
        z += ripple*np.sin(11*q + 2*phi - 17*index*dt)*q**2
        z += ripple*.32*np.cos(7*q - 3*phi - 11*index*dt)*q
        return np.stack((r*c, r*s, z), axis=-1)[::-1].copy()

    # Emission history in world space. Once a parcel clears the lip, it
    # retains the cup velocity at release and falls freely under gravity.
    a, b, _, _, dep, half, flow = states.T
    radial = radius*np.cos(a) + lip*np.sin(a)
    rim = np.stack((radial*np.cos(b), radial*np.sin(b),
                    lip*np.cos(a)-radius*np.sin(a)), axis=-1) + offset
    rim_velocity = np.gradient(rim, dt, axis=0)
    jet_speed = np.sqrt(gravity*dep)
    velocity = rim_velocity + jet_speed[:, None]*np.stack(
        (np.cos(a)*np.cos(b), np.cos(a)*np.sin(b), -np.sin(a)), axis=-1)
    # Split the jet into parcels with a capillary wavelength proportional to
    # the jet radius. Each parcel keeps its emitted volume after detachment.
    # A short satellite parcel occasionally follows a larger drop.
    outgoing = np.flatnonzero(flow > 0)
    parcels = []
    if len(outgoing):
        start = outgoing[0]
        while start <= outgoing[-1]:
            r = sqrt(flow[min(start+10, outgoing[-1])]/(pi*gravity*.17))
            samples = round(hz*max(.036, min(.079, 9*r/(gravity*.17))))
            if len(parcels) % 4 == 2:
                samples = round(samples*.52)
            stop = min(start + samples, outgoing[-1]+1)
            parcels.append((start, stop))
            start = stop

    # Map every section of the sheet to its droplet. A spherical cap has
    # normalized volume (2 + 3*x - x**3)/4 up to axial position x in [-1, 1].
    midpoint = np.arange(len(flow))/hz
    drop_r = np.zeros(len(flow))
    cap = np.zeros(len(flow))
    for start, stop in parcels:
        part = slice(start, stop)
        mass = np.cumsum(flow[part])*dt
        volume = mass[-1]
        midpoint[part] = np.average(np.arange(start, stop), weights=flow[part])*dt
        drop_r[part] = (3*volume/(4*pi))**(1/3)
        fraction = (mass - mass[0])/max(1e-12, volume - mass[0])
        cap[part] = 2*np.sin(np.arcsin(np.clip(1-2*fraction, -1, 1))/3)
    centers = np.rint(midpoint*hz).astype(int)
    age = np.arange(0, .47, dt)
    theta = np.arange(16)*2*pi/16

    def pour(index):
        ids = np.maximum(0, index - np.rint(age*hz).astype(int))
        center = rim[ids] + velocity[ids]*age[:, None]
        center[:, 2] += dep[ids]*.44 - .5*gravity*age**2
        # Gravity stretches the stream. Conserve volume along it as the
        # broad sheet leaving the rim contracts into a circular jet.
        travel = np.linalg.norm(np.gradient(center, age, axis=0), axis=1)
        area = flow[ids]/np.maximum(travel, .15)
        radius_eq = np.sqrt(area/pi)
        gather = np.exp(-(age/.075)**1.55)
        width = gather*radius*np.sin(half[ids]) + (1-gather)*radius_eq
        thick = np.minimum(.14, area/(pi*np.maximum(width, .0001)))
        # Keep a closed cross section as the film clears the rolled edge.
        thick = np.maximum(thick, .50*dep[ids]*np.exp(-(age/.046)**2))
        # The thin leading and trailing edges break up first. As surface
        # tension rounds a drop, contract its length and widen it to match.
        mid = centers[ids]
        flight = index*dt - midpoint[ids]
        detach = .08 + .10*np.clip(drop_r[ids]/.14, 0, 1)
        mix = np.clip((flight - detach + .053)/.10, 0, 1)
        mix = np.where(flow[ids] > 0, mix*mix*(3-2*mix), 0.)
        after = np.maximum(0, flight - detach)
        aspect = 1 + .48*np.cos(47*after)*np.exp(-15*after)
        across_r = drop_r[ids]*np.sqrt(np.maximum(0, (1-cap[ids]**2)/aspect))
        drop_v = velocity[mid].copy()
        drop_v[:, 2] -= gravity*flight
        axis = drop_v / np.maximum(.01, np.linalg.norm(drop_v, axis=1))[:, None]
        drops = rim[mid] + velocity[mid]*flight[:, None]
        drops[:, 2] += dep[mid]*.44 - .5*gravity*flight**2
        drops += axis*(cap[ids]*drop_r[ids]*aspect)[:, None]
        center += (drops-center)*mix[:, None]
        width += (across_r-width)*mix
        thick += (across_r-thick)*mix
        screen_z = center[:, 2]*cos(elevation) + center[:, 1]*sin(elevation)
        edge = np.clip((screen_z + 2.54)/.42, 0, 1)
        scale = edge*edge*(3-2*edge)
        across = (width*scale)[:, None]*np.sin(theta)
        normal = (thick*scale)[:, None]*np.cos(theta)
        # Follow the curvature of the circular opening at release.
        bend = (np.sqrt(np.maximum(0, radius**2 - across**2)) - radius)*gather[:, None]
        direction = velocity[ids].copy()
        direction[:, 2] -= gravity*age
        direction += (drop_v-direction)*mix[:, None]
        direction = np.arctan2(-direction[:, 2], np.linalg.norm(direction[:, :2], axis=1))[:, None]
        outward = np.sin(direction)*normal + bend*np.cos(a[ids, None])
        cb, sb = np.cos(b[ids, None]), np.sin(b[ids, None])
        xyz = np.stack((outward*cb - across*sb, outward*sb + across*cb,
                        np.cos(direction)*normal - bend*np.sin(a[ids, None])), axis=-1)
        return (center[:, None, :] + xyz)[::-1].copy()

    # Bake into native geometry keys. No external simulation cache or
    # frame-change callback is needed to play the saved Blender scenes.
    def bake(name, func, parent):
        obj = geometry(name, func(0), parent, juice, caps=False)
        obj.shape_key_add(name="Rest")
        keys = obj.data.shape_keys
        keys.use_relative = False
        for frame in range(scene.frame_end + 1):
            if frame:
                shape = obj.shape_key_add(name="Sample %03d" % frame, from_mix=False)
                shape.interpolation = "KEY_LINEAR"
                shape.data.foreach_set("co", func(frame*hz//fps).astype("f").ravel())
            keys.eval_time = 10*frame
            keys.keyframe_insert(data_path="eval_time", frame=frame+1)
        return obj

    for f in range(scene.frame_end + 1):
        pitch, turn = states[f*hz//fps, :2]
        keyframe(root, "rotation_euler", (0, pitch, turn), f+1)
    bake("Coffee surface", surface, root)
    bake("Gravity spill", pour, None)
    # Small surface bubbles near the high wall travel with the slosh.
    for i, (angle, r) in enumerate([(2.34, .036), (2.45, .022), (2.51, .029), (1.22, .019), (1.29, .032), (.91, .018)]):
        bubble = bead(root, "Crema", (0, 0, 0), r, juice)
        for f in range(scene.frame_end + 1):
            t = f/fps
            h, m = states[f*hz//fps, 2:4]
            angle_f = angle + .095*sin(2*pi*t/duration + i*.12)
            dist = (r0+taper*h)/(1-taper*m*cos(angle_f)) - (.068 + .038*sin(2*pi*t/duration + i))
            x = dist*cos(angle_f)
            keyframe(bubble, "location", (x, dist*sin(angle_f), h + m*x - .007), f+1)


def build():
    batch = bpy.app.background and "--" in sys.argv
    args = sys.argv[sys.argv.index("--")+1:] if batch else []
    dest = Path(args[0]) if args else None
    props = args[1:] if len(args) > 1 else PROPS
    builders = {"drive": usb_drive, "cup": coffee, "key": enter_key, "battery": battery}
    scenes = []
    for name in props:
        studio(name)
        builders[name]()
        scene.frame_set(1)
        scenes.append(scene)
        if dest:
            folder = dest/name
            folder.mkdir(parents=True, exist_ok=True)
            scene.render.filepath = str(folder) + "/"
            scene.render.use_persistent_data = True
            bpy.ops.render.render(animation=True)
    bpy.context.window.scene = scenes[0]
    for area in bpy.context.screen.areas:
        if area.type == "VIEW_3D":
            area.spaces.active.region_3d.view_perspective = "CAMERA"


if __name__ == "__main__":
    build()
