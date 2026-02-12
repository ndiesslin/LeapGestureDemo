import * as THREE from 'three'

// UI Elements
const statusPill = document.getElementById('status-pill')!
const pinchVal = document.getElementById('pinch-val')!
const pinchMeter = document.getElementById('pinch-meter')!
const grabVal = document.getElementById('grab-val')!
const grabMeter = document.getElementById('grab-meter')!
const pitchEl = document.getElementById('pitch')!
const rollEl = document.getElementById('roll')!
const yawEl = document.getElementById('yaw')!

// Three.js Setup
const container = document.getElementById('canvas-container')!
const scene = new THREE.Scene()
const camera = new THREE.PerspectiveCamera(60, container.clientWidth / container.innerHeight, 0.1, 1000)
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
renderer.setSize(container.clientWidth, container.innerHeight)
container.appendChild(renderer.domElement)

// Visual Assets
const handGroup = new THREE.Group()
scene.add(handGroup)

// Palm
const palmGeo = new THREE.BoxGeometry(1.2, 0.3, 1.2)
const palmMat = new THREE.MeshPhongMaterial({ color: 0x00ff88, wireframe: true })
const palmMesh = new THREE.Mesh(palmGeo, palmMat)
handGroup.add(palmMesh)

// Finger Tips
const fingerMeshes: THREE.Mesh[] = []
const fingerGeo = new THREE.SphereGeometry(0.15, 16, 16)
const fingerMat = new THREE.MeshPhongMaterial({ color: 0x00ccff })

for (let i = 0; i < 5; i++) {
    const mesh = new THREE.Mesh(fingerGeo, fingerMat)
    handGroup.add(mesh)
    fingerMeshes.push(mesh)
}

// Lighting
const ambient = new THREE.AmbientLight(0xffffff, 0.6)
scene.add(ambient)
const point = new THREE.PointLight(0xffffff, 1)
point.position.set(10, 10, 10)
scene.add(point)

camera.position.set(0, 3, 6)
camera.lookAt(0, 0, 0)

// WebSocket Connection
const socket = new WebSocket("ws://localhost:6437/v6.json")

socket.onopen = () => {
    statusPill.textContent = "CONNECTED"
    statusPill.className = "connected"
}

socket.onmessage = (event) => {
    const data = JSON.parse(event.data)
    if (!data.hands) return

    if (data.hands.length > 0) {
        const hand = data.hands[0]
        const pointables = data.pointables || []
        const handPointables = pointables.filter((p: any) => p.handId === hand.id)

        // Update UI
        const pinch = Math.round(hand.pinchStrength * 100)
        const grab = Math.round(hand.grabStrength * 100)
        
        pinchVal.textContent = `${pinch}%`
        pinchMeter.style.width = `${pinch}%`
        grabVal.textContent = `${grab}%`
        grabMeter.style.width = `${grab}%`

        // Update Fingers UI
        handPointables.forEach((p: any) => {
            const el = document.getElementById(`f${p.type}`)
            if (el) el.className = p.extended ? "finger-box active" : "finger-box"
        })

        // Update 3D Transform
        // Mapping: Leap mm -> Three units (/50 for smaller scale)
        handGroup.position.set(
            hand.palmPosition[0] / 50,
            (hand.palmPosition[1] - 200) / 50,
            hand.palmPosition[2] / 50
        )

        // Hand Rotation (Approximate from palmNormal and direction)
        const normal = new THREE.Vector3(...hand.palmNormal)
        const direction = new THREE.Vector3(...hand.direction)
        
        pitchEl.textContent = normal.x.toFixed(2)
        rollEl.textContent = normal.y.toFixed(2)
        yawEl.textContent = normal.z.toFixed(2)

        palmMesh.lookAt(new THREE.Vector3().addVectors(palmMesh.position, normal))

        // Finger Tips positions
        fingerMeshes.forEach(m => m.visible = false)
        handPointables.forEach((p: any) => {
            if (fingerMeshes[p.type]) {
                const mesh = fingerMeshes[p.type]
                mesh.visible = true
                mesh.position.set(
                    (p.tipPosition[0] - hand.palmPosition[0]) / 50,
                    (p.tipPosition[1] - hand.palmPosition[1]) / 50,
                    (p.tipPosition[2] - hand.palmPosition[2]) / 50
                )
            }
        })

        handGroup.visible = true
    } else {
        handGroup.visible = false
    }
}

socket.onclose = () => {
    statusPill.textContent = "DISCONNECTED"
    statusPill.className = ""
}

// Animation Loop
function animate() {
    requestAnimationFrame(animate)
    renderer.render(scene, camera)
}
animate()

// Resize
window.addEventListener('resize', () => {
    camera.aspect = container.clientWidth / container.innerHeight
    camera.updateProjectionMatrix()
    renderer.setSize(container.clientWidth, container.innerHeight)
})
