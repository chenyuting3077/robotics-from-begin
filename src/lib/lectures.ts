/** The lectures of the MuJoCo course, in order. */
export const lectures = [
  { slug: '1-model-and-pd', title: 'Meet MuJoCo', summary: 'MJCF, the simulation loop and joint-space PD control, on a wheeled biped you can tune live.' },
  { slug: '2-integrators', title: 'Numerical integrators', summary: 'Six explicit and implicit methods on the same system: energy drift, order of accuracy and stiffness.' },
  { slug: '3-optimization', title: 'Constrained optimization', summary: 'The KKT conditions, Newton’s method and line search, used to find a standing pose for the biped.' },
  { slug: '4-lqr', title: 'LQR', summary: 'Linearize, solve the Riccati equation and balance the biped. Then push it.' },
  { slug: '5-walking', title: 'Walking', summary: 'Plan when and where a biped steps, where the ground pushes and how the body moves.' },
  { slug: '6-reference-motion', title: 'Reference motion', summary: 'Turn the plan into joint angles with inverse kinematics, and save the walk.' },
  { slug: '7-mpc', title: 'MPC', summary: 'Plan ahead inside the limits, do the first step and plan again, so the biped stays on its table.' },
  { slug: '8-rl', title: 'Reinforcement learning', summary: 'No model this time: PPO learns to balance the cart-pole by trial, right in your browser.' },
  { slug: '4-pose', title: 'The pose of the robot', summary: 'Where the robot stands and which way it faces, in one matrix: chains of frames from the LiDAR to the map, how an error in the extrinsics or in one move spreads, and the pose in the middle of a scan.' },
];

export const slamLectures = [
  { slug: '1-what-is-slam', title: 'Simultaneous Localization and Mapping', summary: 'What a LiDAR measures, why odometry drifts, and how loop closure pulls the path back: the problem of the whole course.' },
  { slug: '2-orientation', title: 'Writing down a rotation', summary: 'From one angle on a floor to three arrows in 3D: why the order of turns matters, gimbal lock, the rotation matrix, and the rotation vector.' },
  { slug: '3-exp-and-log', title: 'Changing a rotation a little', summary: 'Why a rotation matrix cannot simply be added to, and how Exp and Log, with the rotation vector, change it and keep it a rotation.' },
];

/** Lectures by the folder of their course, which is also the first part of their address. */
export const courses: Record<string, typeof lectures> = { mujoco: lectures, 'lidar-slam': slamLectures };
