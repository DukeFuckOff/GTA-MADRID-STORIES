-- ARMPAL: abre y cierra al hacer clic.
-- Mete este Script DENTRO del modelo "Armpal" y dale a Play.

local TIEMPO = 0.8   -- segundos que tarda en abrir o cerrar
local ABIERTO = 0    -- 0 = plano del todo (180 grados)
local CERRADO = 180  -- 180 = cerrado. Prueba 70 para dejarlo en modo portatil

local TweenService = game:GetService("TweenService")
local modelo = script.Parent

local function busca(nombre)
	for _, p in ipairs(modelo:GetDescendants()) do
		if p:IsA("BasePart") and p.Name == nombre then return p end
	end
	error("No encuentro la pieza " .. nombre .. ". No le cambies el nombre.")
end

-- la bisagra es la linea que va de Eje_A a Eje_B
local a, b, base = busca("Eje_A"), busca("Eje_B"), busca("Base_Carcasa")
a.Transparency, b.Transparency = 1, 1

local tapa = {}
for _, p in ipairs(modelo:GetDescendants()) do
	if p:IsA("BasePart") then
		p.Anchored = true
		if p.Name:sub(1, 5) == "Tapa_" then table.insert(tapa, p) end
	end
end

-- todo se guarda respecto a la base, por si mueves el modelo
local eje0 = base.CFrame:ToObjectSpace(CFrame.lookAt(a.Position, b.Position, base.CFrame.UpVector))
local reposo = {}
for _, p in ipairs(tapa) do
	reposo[p] = (base.CFrame * eje0):ToObjectSpace(p.CFrame)
end

local angulo = Instance.new("NumberValue")
angulo.Value = ABIERTO

local function coloca()
	local eje = base.CFrame * eje0 * CFrame.Angles(0, 0, math.rad(-angulo.Value))
	for _, p in ipairs(tapa) do
		p.CFrame = eje * reposo[p]
	end
end
angulo.Changed:Connect(coloca)

local abierto = true
local function cambia()
	abierto = not abierto
	TweenService:Create(angulo, TweenInfo.new(TIEMPO, Enum.EasingStyle.Quad, Enum.EasingDirection.InOut), {
		Value = abierto and ABIERTO or CERRADO
	}):Play()
end

for _, p in ipairs(modelo:GetDescendants()) do
	if p:IsA("BasePart") then
		local clic = Instance.new("ClickDetector")
		clic.MaxActivationDistance = 60
		clic.Parent = p
		clic.MouseClick:Connect(cambia)
	end
end
