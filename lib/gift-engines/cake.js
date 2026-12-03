// Fixed adapters for the two captured cake modules. No dynamic evaluation, remote
// scripts, application runtime, analytics, or network services are loaded here.
// Origin: https://www.posyforyou.com/cake (captured source module 36627 / 76380).
import * as THREE from "three";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import builderFactory from "./cake-builder.js";
import schemaFactory from "./cake-schema.js";

const three = {
  I9Y: THREE.Vector2, Pq0: THREE.Vector3, GOR: THREE.CanvasTexture,
  GJx: THREE.RepeatWrapping, uSd: THREE.MeshPhysicalMaterial, Q1f: THREE.Color,
  Gu$: THREE.SphereGeometry, LoY: THREE.BufferGeometry, qtW: THREE.Float32BufferAttribute,
  ZLX: THREE.InstancedMesh, kn4: THREE.Matrix4, PTz: THREE.Quaternion,
  eaF: THREE.Mesh, YJl: THREE.Group, B6O: THREE.CatmullRomCurve3, O9p: THREE.Euler,
  qU7: THREE.CapsuleGeometry, Ho_: THREE.CylinderGeometry, _4j: THREE.MeshStandardMaterial,
  V9B: THREE.MeshBasicMaterial, CV9: THREE.QuadraticBezierCurve3, j6: THREE.TubeGeometry,
  kxk: THREE.Sprite, RoJ: THREE.SpriteMaterial, er$: THREE.SRGBColorSpace,
  jGm: THREE.CurvePath, VnP: THREE.LineCurve3, NRn: THREE.Box3, $EB: THREE.DoubleSide,
  iNn: THREE.BoxGeometry, O3Y: THREE.TorusGeometry, ypk: THREE.Shape,
  QCA: THREE.ExtrudeGeometry, UtB: THREE.Box2, THS: THREE.BufferAttribute,
  nzx: THREE.LatheGeometry, WBB: THREE.IcosahedronGeometry, MSw: THREE.ShapeGeometry,
  bdM: THREE.PlaneGeometry, Zcv: THREE.Plane,
};
const schema = {}, builder = {};
const requireModule = id => {
  if (id === 85339) return three;
  if (id === 21375) return { ec: mergeVertices };
  if (id === 76380) return schema;
  if (id === 67371) return { V8: text => String(text).replace(/[\u0000-\u001f]/g, ""), Z$: value => typeof value === "string" && value.startsWith("data:image/jpeg;base64,") };
  throw new Error(`Unexpected cake dependency ${id}`);
};
requireModule.d = (target, exports) => { for (const [key, getter] of Object.entries(exports)) Object.defineProperty(target, key, { enumerable: true, get: getter }); };
requireModule.r = () => {};
schemaFactory({}, schema, requireModule);
builderFactory({}, builder, requireModule);
export const cakeEngine = builder;
