export interface Lecture { slug?: string; title: string; summary: string; part?: number }

/** The lectures of the MuJoCo course, in order. */
export const lectures: Lecture[] = [
  { slug: '1-model-and-pd', title: 'Meet MuJoCo', summary: 'MJCF, the simulation loop and joint-space PD control, on a wheeled biped you can tune live.' },
  { slug: '2-integrators', title: 'Numerical integrators', summary: 'Six explicit and implicit methods on the same system: energy drift, order of accuracy and stiffness.' },
  { slug: '3-optimization', title: 'Constrained optimization', summary: 'The KKT conditions, Newton’s method and line search, used to find a standing pose for the biped.' },
  { slug: '4-lqr', title: 'LQR', summary: 'Linearize, solve the Riccati equation and balance the biped. Then push it.' },
  { slug: '5-walking', title: 'Walking', summary: 'Plan when and where a biped steps, where the ground pushes and how the body moves.' },
  { slug: '6-reference-motion', title: 'Reference motion', summary: 'Turn the plan into joint angles with inverse kinematics, and save the walk.' },
  { slug: '7-mpc', title: 'MPC', summary: 'Plan ahead inside the limits, do the first step and plan again, so the biped stays on its table.' },
  { slug: '8-rl', title: 'Reinforcement learning', summary: 'No model this time: PPO learns to balance the cart-pole by trial, right in your browser.' },
];

/** The SLAM lectures in course order, with their part: 1 the foundations, 2 the chapters of Gao's book, 3 the camera. Those without a slug are still to come; they are written from the last one back, so the numbers stay put. */
export const slamLectures: Lecture[] = [
  { part: 1, slug: '1-what-is-slam', title: 'Simultaneous Localization and Mapping', summary: 'What a LiDAR measures, why odometry drifts, and how loop closure pulls the path back: the problem of the whole course.' },
  { part: 1, slug: '2-orientation', title: 'Writing down a rotation', summary: 'From one angle on a floor to three arrows in 3D: why the order of turns matters, gimbal lock, the rotation matrix, the rotation vector, and the quaternion.' },
  { part: 1, slug: '3-exp-and-log', title: 'Changing a rotation a little', summary: 'Why a rotation matrix cannot simply be added to, and how Exp and Log, with the rotation vector, change it and keep it a rotation.' },
  { part: 1, slug: '4-pose', title: 'The pose of the robot', summary: 'Where the robot stands and which way it faces, in one matrix: chains of frames from the LiDAR to the map, how an error in the extrinsics or in one move spreads, and the pose in the middle of a scan.' },
  { part: 1, title: 'Motion', summary: 'How a rotation and a pose change in time: angular velocity, stepping forward, and the robot’s speed against the map’s.' },
  { part: 1, title: 'Differentiating a rotation', summary: 'Small changes on the right, the adjoint, and the Jacobians every estimator needs.' },
  { part: 1, title: 'Noise and probability', summary: 'Gaussians, covariance and how it spreads, and why the most likely answer is a least-squares problem.' },
  { part: 1, title: 'Least squares', summary: 'Fitting lines and planes with eigenvectors, Gauss-Newton, Levenberg-Marquardt, robust kernels and priors.' },
  { part: 1, slug: '9-kalman-filter', title: 'The Kalman filter', summary: 'Two sensors that are each wrong in their own way: predicting with the IMU, updating with the LiDAR, the EKF for ranges that bend, and the update as a least-squares problem.' },
  { part: 2, title: 'The IMU', summary: 'What an accelerometer and a gyroscope read, their bias and noise, and where the IMU alone takes the robot.' },
  { part: 2, title: 'IMU and GNSS in an error-state filter', summary: 'Satellite positions on a flat map, and the error-state Kalman filter that fuses them with the IMU.' },
  { part: 2, title: 'Preintegration', summary: 'The same fusion solved as a graph, with the IMU readings between two poses added up once.' },
  { part: 2, title: 'Point clouds', summary: 'Nearest neighbours with grids and k-d trees, and fitting lines and planes to points.' },
  { part: 2, title: '2D LiDAR mapping', summary: 'Scan matching, occupancy grids, submaps and loop closure on a floor.' },
  { part: 2, title: '3D LiDAR odometry', summary: 'ICP, NDT, feature and direct odometry, deskew, and a LiDAR with an IMU, loosely coupled.' },
  { part: 2, slug: '16-fast-lio', title: 'FAST-LIO', summary: 'Tightly coupled LiDAR-inertial odometry: one iterated error-state filter per scan, feature points against planes and lines, and a gain the size of the state.' },
  { part: 2, slug: '17-fast-lio2', title: 'FAST-LIO2', summary: 'FAST-LIO with every raw point instead of features, the extrinsics in the state, and a map kept in an ikd-Tree that grows.' },
  { part: 2, title: 'Building a map offline', summary: 'Keyframes, a pose graph, loop detection, and the map exported.' },
  { part: 2, title: 'Localization in a map', summary: 'Finding the robot in a map built before, and staying in it.' },
  { part: 2, title: 'The methods side by side', summary: 'LOAM to Point-LIO, each placed on the framework of lecture 1.' },
  { part: 3, title: 'The camera and direct alignment', summary: 'The pinhole camera, the photometric error, and aligning patches of an image without picking features.' },
  { part: 3, slug: '22-fast-livo2', title: 'FAST-LIVO2', summary: 'A LiDAR, an IMU and a camera in one iterated error-state filter, sharing one map of voxels.' },
];

export const courses: Record<string, Lecture[]> = { mujoco: lectures, 'lidar-slam': slamLectures };
export const courseNames: Record<string, string> = { mujoco: 'MuJoCo course', 'lidar-slam': 'LiDAR SLAM' };
