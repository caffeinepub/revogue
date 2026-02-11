import Map "mo:core/Map";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Nat32 "mo:core/Nat32";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // Types for roles and user profiles
  public type Profile = {
    principal : Principal;
    displayName : Text;
    email : Text;
    shippingAddress : Text;
    // additional fields can be added here
  };

  public type Product = {
    id : Nat;
    seller : Principal;
    name : Text;
    description : Text;
    price : Nat;
    available : Bool;
  };

  public type OrderStatus = {
    #pending;
    #paid;
    #cancelled;
  };

  public type Order = {
    id : Nat;
    buyer : Principal;
    products : [Product];
    total : Nat;
    status : OrderStatus;
    shippingAddress : Text;
  };

  // Used for batch updates/deletes. Products are only soft deleted.
  public type SellerMetaData = {
    #active;
    #deleted;
  };

  // Persistent state
  var productCount = 0;
  var orderCount = 0;
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Main persistent storage
  let profiles = Map.empty<Principal, Profile>();
  let products = Map.empty<Nat, Product>();
  let orders = Map.empty<Nat, Order>();

  // Helper function to check if user is seller or admin
  func isSellerOrAdmin(caller : Principal) : Bool {
    let role = AccessControl.getUserRole(accessControlState, caller);
    role == #admin or role == #user; // In the access-control module, sellers are represented as #user
  };

  // MILestone 1: Internet Identity Signup/Profile Management
  public shared ({ caller }) func signupOrUpdateProfile(profile : Profile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can save profiles");
    };
    profiles.add(caller, profile);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : Profile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    profiles.add(caller, profile);
  };

  public query ({ caller }) func getCallerUserProfile() : async ?Profile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can fetch profiles");
    };
    profiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?Profile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    profiles.get(user);
  };

  // Admin functions to get and update any user profile.
  public shared ({ caller }) func adminGetUserProfile(user : Principal) : async ?Profile {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admin can view user profiles");
    };
    profiles.get(user);
  };

  public shared ({ caller }) func adminUpdateUserProfile(user : Principal, profile : Profile) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admin can update user profiles");
    };
    profiles.add(user, profile);
  };

  // Milestone 2: Product Management (Seller/Admin Only)
  public query ({ caller }) func getAllProducts() : async [Product] {
    // Public endpoint - anyone can view products
    products.values().toArray();
  };

  public query ({ caller }) func getProduct(productId : Nat) : async ?Product {
    // Public endpoint - anyone can view a product
    products.get(productId);
  };

  public shared ({ caller }) func addProduct(product : Product) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users (sellers) can add products");
    };
    // Ensure the product is assigned to the caller
    let newProduct = {
      product with 
      id = productCount;
      seller = caller;
    };
    products.add(productCount, newProduct);
    productCount += 1;
  };

  public shared ({ caller }) func updateProduct(productId : Nat, product : Product) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can update products");
    };
    
    switch (products.get(productId)) {
      case (null) { 
        Runtime.trap("Product not found");
      };
      case (?existingProduct) {
        // Sellers can only update their own products, admins can update any
        if (existingProduct.seller != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: You can only update your own products");
        };
        // Preserve the original seller
        let updatedProduct = {
          product with 
          id = productId;
          seller = existingProduct.seller;
        };
        products.add(productId, updatedProduct);
      };
    };
  };

  public shared ({ caller }) func removeProduct(productId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can delete products");
    };
    
    switch (products.get(productId)) {
      case (null) { 
        Runtime.trap("Product not found");
      };
      case (?existingProduct) {
        // Sellers can only delete their own products, admins can delete any
        if (existingProduct.seller != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: You can only delete your own products");
        };
        products.remove(productId);
      };
    };
  };

  // Milestone 3: Order Processing (Buyer/Admin Only)
  public shared ({ caller }) func placeOrder(productIds : [Nat], shippingAddress : Text) : async () {
    // Must be authenticated to place an order
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can place orders");
    };

    let userProducts = productIds.map(
      func(productId) {
        switch (products.get(productId)) {
          case (null) { 
            Runtime.trap("Product not found");
          };
          case (?product) { product };
        };
      }
    );

    // Always recalculate total prices server-side
    let total = userProducts.foldLeft(
      0,
      func(acc, product) { acc + product.price },
    );

    let newOrder : Order = {
      id = orderCount;
      buyer = caller;
      products = userProducts;
      total;
      status = #pending;
      shippingAddress;
    };

    orders.add(orderCount, newOrder);
    orderCount += 1;
  };

  public shared ({ caller }) func updateOrderStatus(orderId : Nat, status : OrderStatus) : async () {
    // Only admins can update order status
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can update order status");
    };

    switch (orders.get(orderId)) {
      case (null) { 
        Runtime.trap("Order not found");
      };
      case (?order) {
        let updatedOrder = { order with status };
        orders.add(orderId, updatedOrder);
      };
    };
  };

  // Milestone 4: Seller Dashboard (Accessible by Seller/Admin Only)
  public query ({ caller }) func getSellerProducts(seller : Principal) : async [Product] {
    // Sellers can only view their own products, admins can view any seller's products
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view seller products");
    };
    if (caller != seller and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: You can only view your own products");
    };

    products.values().toArray().filter(
      func(product) { product.seller == seller }
    );
  };

  public query ({ caller }) func getSellerOrders(seller : Principal) : async [Order] {
    // Sellers can only view orders containing their products, admins can view any
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view seller orders");
    };
    if (caller != seller and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: You can only view your own orders");
    };

    orders.values().toArray().filter(
      func(order) { 
        order.products.find(func(product) { product.seller == seller }) != null 
      },
    );
  };

  // Milestone 5: Admin Panel (Accessible by Admin Only)
  public query ({ caller }) func getAllUsers() : async [Profile] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admin can perform this action");
    };
    profiles.values().toArray();
  };

  public shared ({ caller }) func adminUpdateUserRole(user : Principal, role : AccessControl.UserRole) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admin can change user roles");
    };
    AccessControl.assignRole(accessControlState, caller, user, role);
  };

  public query ({ caller }) func getAllOrders() : async [Order] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admin can get all orders");
    };
    orders.values().toArray();
  };

  public query ({ caller }) func getAllSellers() : async [Profile] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admin can view all sellers");
    };
    candidateProfilesByRole(#user); // Sellers are represented as #user in access-control
  };

  public query ({ caller }) func getAllAdmins() : async [Profile] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admin can view all admins");
    };
    candidateProfilesByRole(#admin);
  };

  // Helper to fetch profiles by role
  func candidateProfilesByRole(role : AccessControl.UserRole) : [Profile] {
    let candidates = profiles.values().toArray();
    let filteredCandidates = candidates.filter(
      func(profile) {
        let userRole = AccessControl.getUserRole(accessControlState, profile.principal);
        userRole == role;
      }
    );
    filteredCandidates;
  };

  public query ({ caller }) func getBuyerOrders() : async [Order] {
    // Users can only view their own orders
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view their orders");
    };
    orders.values().toArray().filter(
      func(order) { order.buyer == caller }
    );
  };

  public query ({ caller }) func getSellerListing(seller : Principal) : async [Product] {
    // Sellers can only view their own listings, admins can view any
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view seller listings");
    };
    if (caller != seller and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: You can only view your own listings");
    };

    products.values().toArray().filter(
      func(product) { product.seller == seller }
    );
  };

  // Order Management
  public query ({ caller }) func getOrder(orderId : Nat) : async ?Order {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view orders");
    };

    switch (orders.get(orderId)) {
      case (null) { null };
      case (?order) {
        // Buyers can view their own orders, sellers can view orders containing their products, admins can view all
        let isBuyer = order.buyer == caller;
        let isSeller = order.products.find(func(product) { product.seller == caller }) != null;
        let isAdmin = AccessControl.isAdmin(accessControlState, caller);
        
        if (isBuyer or isSeller or isAdmin) {
          ?order;
        } else {
          Runtime.trap("Unauthorized: You can only view your own orders or orders containing your products");
        };
      };
    };
  };
};
